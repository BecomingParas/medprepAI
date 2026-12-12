import { prisma } from '@sass-project/database';
import { EsewaService } from './providers/esewa/esewa.service';
import { InitiatePaymentDto, PaymentMethod } from './dto/initiate-payment.dto';
import { VerifyPaymentDto } from './dto/verify-payment.dto';

export class PaymentsService {
  private prisma = prisma;
  private esewaService: EsewaService;

  constructor() {
    this.esewaService = new EsewaService();
  }

  private log(message: string) {
    console.log(`[PaymentsService] ${message}`);
  }

  private error(message: string, error?: any) {
    console.error(`[PaymentsService] ${message}`, error || '');
  }

  /**
   * Initiate payment
   */
  async initiatePayment(userId: string, dto: InitiatePaymentDto) {
    // Verify subscription exists
    const subscription = await this.prisma.subscription.findUnique({
      where: { id: dto.subscriptionId },
    });

    if (!subscription) {
      throw new Error('Subscription not found');
    }

    if (subscription.userId !== userId) {
      throw new Error('Unauthorized subscription access');
    }

    // **SECURITY**: Use server-side pricing from subscription, never trust client
    const serverAmount = parseFloat(subscription.priceNPR.toString());

    // Validate client amount matches (if provided)
    if (dto.amount && Math.abs(dto.amount - serverAmount) > 0.01) {
      this.error(
        `Amount mismatch for subscription ${dto.subscriptionId}: ` +
          `client sent ${dto.amount}, server expects ${serverAmount}`,
      );
      throw new Error('Invalid payment amount');
    }

    // Create payment record
    const payment = await this.prisma.payment.create({
      data: {
        subscriptionId: dto.subscriptionId,
        userId,
        amount: serverAmount, // Use server-side amount
        currency: 'NPR',
        method: dto.method as any,
        status: 'PENDING',
        updatedAt: new Date(),
      },
    });

    this.log(
      `Payment initiated: ${payment.id} for user ${userId}, amount: NPR ${serverAmount}`,
    );

    // Generate payment URL based on method
    switch (dto.method) {
      case PaymentMethod.ESEWA:
        return this.initiateEsewaPayment(
          payment.id,
          serverAmount, // Use server-side amount
          dto.taxAmount,
          dto.serviceCharge,
          dto.deliveryCharge,
        );

      case PaymentMethod.KHALTI:
        // TODO: Implement Khalti
        throw new Error('Khalti not yet implemented');

      default:
        throw new Error('Unsupported payment method');
    }
  }

  /**
   * Initiate eSewa payment
   */
  private initiateEsewaPayment(
    paymentId: string,
    amount: number,
    taxAmount?: number,
    serviceCharge?: number,
    deliveryCharge?: number,
  ) {
    const { paymentUrl, formData } = this.esewaService.initiatePayment(
      paymentId, // Use payment ID as transaction UUID
      amount,
      taxAmount || 0,
      serviceCharge || 0,
      deliveryCharge || 0,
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

    // Verify with payment gateway
    let verified = false;

    switch (payment.method) {
      case 'ESEWA':
        verified = await this.verifyEsewaPayment(payment, dto);
        break;

      case 'KHALTI':
        // TODO: Implement Khalti verification
        throw new Error('Khalti not yet implemented');

      default:
        throw new Error('Unsupported payment method');
    }

    if (verified) {
      // Mark payment as completed
      const updatedPayment = await this.prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: 'COMPLETED',
          transactionId: dto.refId || dto.transactionCode,
          paidAt: new Date(),
          gatewayResponse: dto as any,
        },
        include: {
          subscription: true,
        },
      });

      // Activate subscription
      await this.prisma.subscription.update({
        where: { id: payment.subscriptionId },
        data: {
          status: 'ACTIVE',
        },
      });

      this.log(
        `Payment ${payment.id} verified and subscription ${payment.subscriptionId} activated`,
      );

      return {
        success: true,
        payment: updatedPayment,
        alreadyProcessed: false,
      };
    }

    // Payment verification failed
    await this.prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: 'FAILED',
        gatewayResponse: dto as any,
      },
    });

    this.error(`Payment verification failed for ${payment.id}`);

    throw new Error('Payment verification failed');
  }

  /**
   * Verify eSewa payment
   */
  private async verifyEsewaPayment(
    payment: any,
    dto: VerifyPaymentDto,
  ): Promise<boolean> {
    // Step 1: Verify callback signature (if provided)
    if (dto.signature && dto.transactionCode && dto.status) {
      const signatureValid = this.esewaService.verifyCallbackSignature(
        dto.transactionCode,
        dto.status,
        payment.amount.toString(),
        payment.id,
        dto.productCode || '',
        dto.signature,
      );

      if (!signatureValid) {
        this.error(
          `Invalid eSewa signature for payment ${payment.id}`,
        );
        return false;
      }
    }

    // Step 2: Verify with eSewa server
    try {
      const verification = await this.esewaService.verifyPayment(
        payment.id,
        parseFloat(payment.amount.toString()),
      );

      return verification.status === 'COMPLETE';
    } catch (error: any) {
      this.error(
        `eSewa verification error for payment ${payment.id}:`,
        error.message,
      );
      return false;
    }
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
