import { Prisma, prisma, type PrismaClient } from '@sass-project/database';
import { EsewaService } from './providers/esewa/esewa.service';
import type { EsewaVerificationResponse } from './providers/esewa/esewa.types';
import { InitiatePaymentDto, PaymentMethod } from './dto/initiate-payment.dto';
import { VerifyPaymentDto } from './dto/verify-payment.dto';

export class PaymentNotConfirmedError extends Error {
  constructor() {
    super('eSewa has not confirmed this payment yet; it remains pending.');
    this.name = 'PaymentNotConfirmedError';
  }
}

export class PaymentSubscriptionConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PaymentSubscriptionConflictError';
  }
}

type PaymentGateway = Pick<
  EsewaService,
  'initiatePayment' | 'verifyPayment' | 'verifyCallbackSignature'
>;

function amountsMatch(left: number, right: number): boolean {
  return (
    Number.isFinite(left) &&
    Number.isFinite(right) &&
    left.toFixed(2) === right.toFixed(2)
  );
}

export class PaymentsService {
  private readonly prisma: PrismaClient;
  private readonly esewaService: PaymentGateway;

  constructor(
    prismaClient: PrismaClient = prisma,
    esewaService: PaymentGateway = new EsewaService(),
  ) {
    this.prisma = prismaClient;
    this.esewaService = esewaService;
  }

  private log(message: string) {
    console.log(`[PaymentsService] ${message}`);
  }

  private error(message: string, error?: unknown) {
    console.error(`[PaymentsService] ${message}`, error ?? '');
  }

  /**
   * Initiate payment
   */
  async initiatePayment(userId: string, dto: InitiatePaymentDto) {
    if (dto.method !== PaymentMethod.ESEWA) {
      throw new Error('Unsupported payment method');
    }

    const initiation = await this.prisma.$transaction(async (transaction) => {
      const lockedSubscription = await transaction.$queryRaw<
        Array<{ id: string }>
      >(Prisma.sql`
        SELECT "id"
        FROM "Subscription"
        WHERE "id" = ${dto.subscriptionId}::uuid
        FOR UPDATE
      `);
      if (!lockedSubscription.length) {
        throw new Error('Subscription not found');
      }

      const subscription = await transaction.subscription.findUniqueOrThrow({
        where: { id: dto.subscriptionId },
      });
      if (subscription.userId !== userId) {
        throw new Error('Unauthorized subscription access');
      }
      if (subscription.status === 'ACTIVE') {
        throw new Error('Subscription is already active');
      }

      const serverAmount = Number(subscription.priceNPR.toString());
      if (!Number.isFinite(serverAmount) || serverAmount <= 0) {
        throw new Error('This subscription does not require a paid transaction');
      }
      if (!amountsMatch(dto.amount, serverAmount)) {
        this.error(
          `Amount mismatch for subscription ${dto.subscriptionId}: ` +
            `client sent ${dto.amount}, server expects ${serverAmount}`,
        );
        throw new Error('Invalid payment amount');
      }

      const pendingPayment = await transaction.payment.findFirst({
        where: {
          subscriptionId: dto.subscriptionId,
          userId,
          method: 'ESEWA',
          status: 'PENDING',
        },
        orderBy: { createdAt: 'desc' },
      });
      if (pendingPayment) {
        const pendingAmount = Number(pendingPayment.amount.toString());
        if (!amountsMatch(pendingAmount, serverAmount)) {
          throw new Error(
            'An existing payment is pending for a different subscription amount.',
          );
        }
        return {
          paymentId: pendingPayment.id,
          amount: serverAmount,
          resumed: true,
        };
      }

      const createdPayment = await transaction.payment.create({
        data: {
          subscriptionId: dto.subscriptionId,
          userId,
          amount: serverAmount,
          currency: 'NPR',
          method: 'ESEWA',
          status: 'PENDING',
          updatedAt: new Date(),
        },
      });
      await transaction.adminAuditLog.create({
        data: {
          actorId: userId,
          action: 'PAYMENT_INITIATED',
          resourceType: 'Payment',
          resourceId: createdPayment.id,
          metadata: {
            subscriptionId: dto.subscriptionId,
            amount: serverAmount,
            method: 'ESEWA',
          },
        },
      });
      return {
        paymentId: createdPayment.id,
        amount: serverAmount,
        resumed: false,
      };
    });

    if (initiation.resumed) {
      return {
        ...this.initiateEsewaPayment(
          initiation.paymentId,
          initiation.amount,
        ),
        note: 'Resuming existing payment',
      };
    }

    this.log(
      `Payment initiated: ${initiation.paymentId} for user ${userId}, amount: NPR ${initiation.amount}`,
    );
    return this.initiateEsewaPayment(
      initiation.paymentId,
      initiation.amount,
    );
  }

  /**
   * Initiate eSewa payment
   */
  private initiateEsewaPayment(paymentId: string, amount: number) {
    const { paymentUrl, formData } = this.esewaService.initiatePayment(
      paymentId,
      amount,
      0,
      0,
      0,
    );

    return {
      paymentId,
      paymentUrl,
      formData,
      method: 'ESEWA',
    };
  }

  /**
   * Verify payment (called from success callback)
   */
  async verifyPayment(dto: VerifyPaymentDto) {
    const payment = await this.prisma.payment.findUnique({
      where: { id: dto.transactionUuid },
      include: {
        subscription: true,
        user: true,
      },
    });

    if (!payment) {
      throw new Error('Payment not found');
    }
    if (payment.currency !== 'NPR') {
      throw new Error('Payment currency is not supported');
    }
    if (payment.subscription.userId !== payment.userId) {
      throw new Error('Payment and subscription ownership do not match');
    }

    // Already completed
    if (payment.status === 'COMPLETED') {
      this.log(
        `Payment ${payment.id} already completed. Skipping verification.`,
      );
      return {
        success: true,
        payment,
        alreadyProcessed: true,
      };
    }

    if (payment.status !== 'PENDING') {
      throw new Error(`Payment cannot be verified from the ${payment.status} state`);
    }

    // Verify with payment gateway
    let verification: EsewaVerificationResponse;

    switch (payment.method) {
      case 'ESEWA':
        verification = await this.verifyEsewaPayment(payment, dto);
        break;

      case 'KHALTI':
        // TODO: Implement Khalti verification
        throw new Error('Khalti not yet implemented');

      default:
        throw new Error('Unsupported payment method');
    }

    if (verification.status === 'PENDING') {
      throw new PaymentNotConfirmedError();
    }

    if (verification.status === 'COMPLETE') {
      const transactionId = verification.ref_id?.trim();
      if (!transactionId) {
        throw new Error('Verified eSewa response is missing its transaction identifier');
      }
      const result = await this.prisma.$transaction(async (transaction) => {
        const lockedSubscription = await transaction.$queryRaw<
          Array<{ id: string }>
        >(Prisma.sql`
          SELECT "id"
          FROM "Subscription"
          WHERE "id" = ${payment.subscriptionId}::uuid
          FOR UPDATE
        `);
        if (!lockedSubscription.length) {
          throw new Error('Subscription not found');
        }

        const subscription = await transaction.subscription.findUniqueOrThrow({
          where: { id: payment.subscriptionId },
        });
        if (subscription.userId !== payment.userId) {
          throw new Error('Payment and subscription ownership do not match');
        }
        if (subscription.status === 'ACTIVE') {
          throw new PaymentSubscriptionConflictError(
            'The subscription is already active; this payment needs reconciliation.',
          );
        }

        const completedPayment = await transaction.payment.findFirst({
          where: {
            subscriptionId: payment.subscriptionId,
            status: 'COMPLETED',
            id: { not: payment.id },
          },
          select: { id: true },
        });
        if (completedPayment) {
          throw new PaymentSubscriptionConflictError(
            'Another payment has already activated this subscription.',
          );
        }

        const transition = await transaction.payment.updateMany({
          where: { id: payment.id, status: 'PENDING' },
          data: {
            status: 'COMPLETED',
            transactionId,
            paidAt: new Date(),
            gatewayResponse: { ...verification },
            updatedAt: new Date(),
          },
        });
        if (transition.count !== 1) {
          const current = await transaction.payment.findUnique({
            where: { id: payment.id },
            include: { subscription: true },
          });
          if (current?.status === 'COMPLETED') {
            return { payment: current, alreadyProcessed: true };
          }
          throw new Error('Payment status changed before verification completed');
        }

        await transaction.subscription.update({
          where: { id: payment.subscriptionId },
          data: { status: 'ACTIVE' },
        });
        await transaction.adminAuditLog.create({
          data: {
            action: 'PAYMENT_VERIFIED',
            resourceType: 'Payment',
            resourceId: payment.id,
            metadata: { changedFields: ['status', 'paidAt'] },
          },
        });
        const updated = await transaction.payment.findUniqueOrThrow({
          where: { id: payment.id },
          include: { subscription: true },
        });
        return { payment: updated, alreadyProcessed: false };
      });

      this.log(
        `Payment ${payment.id} verified and subscription ${payment.subscriptionId} activated`,
      );

      return {
        success: true,
        payment: result.payment,
        alreadyProcessed: result.alreadyProcessed,
      };
    }

    const failureResult = await this.prisma.$transaction(async (transaction) => {
      const transition = await transaction.payment.updateMany({
        where: { id: payment.id, status: 'PENDING' },
        data: {
          status: 'FAILED',
          gatewayResponse: { ...verification },
          updatedAt: new Date(),
        },
      });
      if (transition.count === 1) {
        await transaction.adminAuditLog.create({
          data: {
            action: 'PAYMENT_VERIFICATION_FAILED',
            resourceType: 'Payment',
            resourceId: payment.id,
            success: false,
            metadata: { changedFields: ['status'] },
          },
        });
        return { alreadyCompleted: false };
      }
      const current = await transaction.payment.findUnique({
        where: { id: payment.id },
        select: { status: true },
      });
      return { alreadyCompleted: current?.status === 'COMPLETED' };
    });

    if (failureResult.alreadyCompleted) {
      const completedPayment = await this.prisma.payment.findUniqueOrThrow({
        where: { id: payment.id },
        include: { subscription: true },
      });
      return { success: true, payment: completedPayment, alreadyProcessed: true };
    }

    this.error(`Payment verification failed for ${payment.id}`);

    throw new Error('Payment verification failed');
  }

  /**
   * Verify eSewa payment
   */
  private async verifyEsewaPayment(
    payment: { id: string; amount: { toString(): string } },
    dto: VerifyPaymentDto,
  ): Promise<EsewaVerificationResponse> {
    const expectedAmount = Number(payment.amount.toString());
    if (!Number.isFinite(expectedAmount)) {
      throw new Error('Stored payment amount is invalid');
    }
    if (dto.totalAmount !== undefined) {
      const callbackAmount = Number(dto.totalAmount);
      if (
        !Number.isFinite(callbackAmount) ||
        callbackAmount.toFixed(2) !== expectedAmount.toFixed(2)
      ) {
        throw new Error('eSewa callback amount does not match the payment');
      }
    }

    // Step 1: Verify callback signature (if provided)
    if (dto.signature) {
      if (
        !dto.transactionCode ||
        !dto.status ||
        !dto.productCode ||
        dto.totalAmount === undefined
      ) {
        throw new Error('The eSewa callback signature fields are incomplete');
      }
      const signatureValid = this.esewaService.verifyCallbackSignature(
        dto.transactionCode,
        dto.status,
        dto.totalAmount,
        payment.id,
        dto.productCode,
        dto.signature,
      );

      if (!signatureValid) {
        this.error(
          `Invalid eSewa signature for payment ${payment.id}`,
        );
        throw new Error('The eSewa callback signature is invalid');
      }
    }

    // Step 2: Verify with eSewa server
    return this.esewaService.verifyPayment(
      payment.id,
      expectedAmount,
    );
  }

  /**
   * Get payment by ID
   */
  async getPayment(paymentId: string, userId: string) {
    const payment = await this.prisma.payment.findFirst({
      where: {
        id: paymentId,
        userId,
      },
      include: {
        subscription: {
          select: {
            id: true,
            plan: true,
            status: true,
            startDate: true,
            endDate: true,
          },
        },
      },
    });

    if (!payment) {
      throw new Error('Payment not found');
    }

    return payment;
  }

  /**
   * Get user's payment history
   */
  async getPaymentHistory(userId: string) {
    return this.prisma.payment.findMany({
      where: { userId },
      include: {
        subscription: {
          select: {
            id: true,
            plan: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }
}
