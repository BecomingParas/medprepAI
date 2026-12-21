import axios from 'axios';
import type { PrismaClient } from '@sass-project/database';
import { PaymentMethod } from '../../../backend/src/payments/dto/initiate-payment.dto';
import {
  PaymentNotConfirmedError,
  PaymentSubscriptionConflictError,
  PaymentsService,
} from '../../../backend/src/payments/payments.service';
import {
  EsewaService,
  EsewaVerificationResponseError,
  EsewaVerificationUnavailableError,
} from '../../../backend/src/payments/providers/esewa/esewa.service';
import type { EsewaVerificationResponse } from '../../../backend/src/payments/providers/esewa/esewa.types';
import { paymentVerificationInput } from '../../../backend/src/payments/verification-input';

jest.mock('axios', () => ({
  __esModule: true,
  default: { get: jest.fn() },
}));

const paymentId = '00000000-0000-4000-8000-000000000001';
const subscriptionId = '00000000-0000-4000-8000-000000000002';
const otherPaymentId = '00000000-0000-4000-8000-000000000003';
const userId = 'student-1';

const providerSuccess: EsewaVerificationResponse = {
  product_code: 'TEST-MERCHANT',
  total_amount: '499.00',
  transaction_uuid: paymentId,
  status: 'COMPLETE',
  ref_id: 'provider-ref-1',
};

function createGateway(
  response: EsewaVerificationResponse = providerSuccess,
) {
  return {
    initiatePayment: () => {
      throw new Error('Not used by these tests.');
    },
    verifyPayment: jest.fn(
      async (_transactionUuid: string, _amount: number) => response,
    ),
    verifyCallbackSignature: jest.fn(
      (
        _transactionCode: string,
        _status: string,
        _totalAmount: string,
        _transactionUuid: string,
        _productCode: string,
        _signature: string,
      ) => true,
    ),
  };
}

function createPaymentHarness(options?: {
  paymentStatus?: 'PENDING' | 'COMPLETED' | 'FAILED';
  currency?: string;
  subscriptionStatus?: string;
  otherCompletedPayment?: boolean;
  gatewayResponse?: EsewaVerificationResponse;
}) {
  let paymentStatus = options?.paymentStatus ?? 'PENDING';
  let subscriptionStatus = options?.subscriptionStatus ?? 'TRIAL';
  let transactionId: string | undefined;

  const paymentRecord = () => ({
    id: paymentId,
    subscriptionId,
    userId,
    status: paymentStatus,
    currency: options?.currency ?? 'NPR',
    method: 'ESEWA',
    amount: { toString: () => '499.00' },
    subscription: {
      id: subscriptionId,
      userId,
      status: subscriptionStatus,
    },
    user: { id: userId },
  });

  const transaction = {
    $queryRaw: jest.fn(async () => [{ id: subscriptionId }]),
    payment: {
      findFirst: jest.fn(async () =>
        options?.otherCompletedPayment ? { id: otherPaymentId } : null,
      ),
      findUnique: jest.fn(async () => paymentRecord()),
      findUniqueOrThrow: jest.fn(async () => paymentRecord()),
      updateMany: jest.fn(
        async (args: {
          where: { status: 'PENDING' };
          data: { status: 'COMPLETED' | 'FAILED'; transactionId?: string };
        }) => {
          if (paymentStatus !== args.where.status) return { count: 0 };
          paymentStatus = args.data.status;
          transactionId = args.data.transactionId;
          return { count: 1 };
        },
      ),
    },
    subscription: {
      findUniqueOrThrow: jest.fn(async () => ({
        id: subscriptionId,
        userId,
        status: subscriptionStatus,
        priceNPR: { toString: () => '499.00' },
      })),
      update: jest.fn(async (args: { data: { status: string } }) => {
        subscriptionStatus = args.data.status;
        return { id: subscriptionId, userId, status: subscriptionStatus };
      }),
    },
    adminAuditLog: {
      create: jest.fn(async () => ({ id: 'audit-1' })),
    },
  };

  const database = {
    payment: {
      findUnique: jest.fn(async () => paymentRecord()),
    },
    $transaction: jest.fn(
      async (
        callback: (client: typeof transaction) => Promise<unknown>,
      ) => callback(transaction),
    ),
  };
  const gateway = createGateway(options?.gatewayResponse);
  const service = new PaymentsService(
    database as unknown as PrismaClient,
    gateway,
  );

  return {
    service,
    gateway,
    database,
    transaction,
    get paymentStatus() {
      return paymentStatus;
    },
    get subscriptionStatus() {
      return subscriptionStatus;
    },
    get transactionId() {
      return transactionId;
    },
  };
}

describe('eSewa callback input', () => {
  it('maps provider fields and preserves the exact signed amount string', () => {
    expect(
      paymentVerificationInput({
        transaction_uuid: paymentId,
        transaction_code: 'tx-code',
        ref_id: 'provider-ref',
        total_amount: '499.00',
        signature: 'signed-value',
        status: 'COMPLETE',
        product_code: 'TEST-MERCHANT',
      }),
    ).toEqual({
      transactionUuid: paymentId,
      transactionCode: 'tx-code',
      refId: 'provider-ref',
      totalAmount: '499.00',
      signature: 'signed-value',
      status: 'COMPLETE',
      productCode: 'TEST-MERCHANT',
    });
  });

  it('rejects a missing or non-string transaction UUID', () => {
    expect(() => paymentVerificationInput({})).toThrow(
      'eSewa transaction_uuid is required',
    );
    expect(() =>
      paymentVerificationInput({ transaction_uuid: [paymentId] }),
    ).toThrow('eSewa transaction_uuid is required');
  });
});

describe('eSewa server verification', () => {
  const get = jest.mocked(axios.get);

  beforeEach(() => {
    process.env.ESEWA_MERCHANT_CODE = 'TEST-MERCHANT';
    process.env.ESEWA_SECRET_KEY = 'unit-test-only';
    process.env.ESEWA_ENVIRONMENT = 'development';
    get.mockReset();
  });

  it('accepts a provider response matching the payment and merchant', async () => {
    get.mockResolvedValue({ data: providerSuccess } as never);
    const service = new EsewaService();

    await expect(service.verifyPayment(paymentId, 499)).resolves.toEqual(
      providerSuccess,
    );
    expect(get).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        params: {
          product_code: 'TEST-MERCHANT',
          total_amount: '499.00',
          transaction_uuid: paymentId,
        },
        timeout: 10000,
      }),
    );
  });

  it.each([
    ['transaction UUID', { ...providerSuccess, transaction_uuid: otherPaymentId }],
    ['merchant code', { ...providerSuccess, product_code: 'OTHER-MERCHANT' }],
    ['amount', { ...providerSuccess, total_amount: '499.01' }],
    ['status', { ...providerSuccess, status: 'UNKNOWN' }],
  ])('rejects a mismatched provider %s', async (_label, data) => {
    get.mockResolvedValue({ data } as never);
    const service = new EsewaService();

    await expect(service.verifyPayment(paymentId, 499)).rejects.toBeInstanceOf(
      EsewaVerificationResponseError,
    );
  });

  it('keeps verification unavailable errors distinct from payment failures', async () => {
    get.mockRejectedValue(new Error('provider offline'));
    const service = new EsewaService();

    await expect(service.verifyPayment(paymentId, 499)).rejects.toBeInstanceOf(
      EsewaVerificationUnavailableError,
    );
  });
});

describe('payment verification state integrity', () => {
  it('rejects an amount mismatch before calling eSewa or activating a subscription', async () => {
    const harness = createPaymentHarness();

    await expect(
      harness.service.verifyPayment({
        transactionUuid: paymentId,
        totalAmount: '499.01',
      }),
    ).rejects.toThrow('eSewa callback amount does not match the payment');

    expect(harness.gateway.verifyPayment).not.toHaveBeenCalled();
    expect(harness.transaction.subscription.update).not.toHaveBeenCalled();
    expect(harness.paymentStatus).toBe('PENDING');
  });

  it('does not verify a payment stored in a non-NPR currency', async () => {
    const harness = createPaymentHarness({ currency: 'USD' });

    await expect(
      harness.service.verifyPayment({ transactionUuid: paymentId }),
    ).rejects.toThrow('Payment currency is not supported');
    expect(harness.gateway.verifyPayment).not.toHaveBeenCalled();
  });

  it('leaves payment state pending when the provider is unavailable', async () => {
    const harness = createPaymentHarness();
    harness.gateway.verifyPayment.mockRejectedValue(
      new EsewaVerificationUnavailableError(),
    );

    await expect(
      harness.service.verifyPayment({ transactionUuid: paymentId }),
    ).rejects.toBeInstanceOf(EsewaVerificationUnavailableError);
    expect(harness.paymentStatus).toBe('PENDING');
    expect(harness.transaction.payment.updateMany).not.toHaveBeenCalled();
  });

  it('does not activate a subscription twice for concurrent callbacks', async () => {
    const harness = createPaymentHarness();
    const dto = { transactionUuid: paymentId };

    const results = await Promise.all([
      harness.service.verifyPayment(dto),
      harness.service.verifyPayment(dto),
    ]);

    expect(results.every(({ success }) => success)).toBe(true);
    expect(results.filter(({ alreadyProcessed }) => alreadyProcessed)).toHaveLength(1);
    expect(harness.paymentStatus).toBe('COMPLETED');
    expect(harness.transactionId).toBe('provider-ref-1');
    expect(harness.transaction.subscription.update).toHaveBeenCalledTimes(1);
  });

  it('rejects a second completed payment for the same subscription', async () => {
    const harness = createPaymentHarness({ otherCompletedPayment: true });

    await expect(
      harness.service.verifyPayment({ transactionUuid: paymentId }),
    ).rejects.toBeInstanceOf(PaymentSubscriptionConflictError);
    expect(harness.paymentStatus).toBe('PENDING');
    expect(harness.transaction.subscription.update).not.toHaveBeenCalled();
  });

  it('does not change a completed payment on a repeated success callback', async () => {
    const harness = createPaymentHarness({ paymentStatus: 'COMPLETED' });

    const result = await harness.service.verifyPayment({
      transactionUuid: paymentId,
    });

    expect(result).toMatchObject({ success: true, alreadyProcessed: true });
    expect(harness.gateway.verifyPayment).not.toHaveBeenCalled();
    expect(harness.database.$transaction).not.toHaveBeenCalled();
  });

  it('requires an exact server-side amount when initiating a payment', async () => {
    const harness = createPaymentHarness();

    await expect(
      harness.service.initiatePayment(userId, {
        subscriptionId,
        amount: 499.01,
        method: PaymentMethod.ESEWA,
      }),
    ).rejects.toThrow('Invalid payment amount');
  });

  it('rejects a callback with an invalid signature before contacting eSewa', async () => {
    const harness = createPaymentHarness();
    harness.gateway.verifyCallbackSignature.mockReturnValue(false);

    await expect(
      harness.service.verifyPayment({
        transactionUuid: paymentId,
        transactionCode: 'tx-code',
        totalAmount: '499.00',
        signature: 'invalid',
        status: 'COMPLETE',
        productCode: 'TEST-MERCHANT',
      }),
    ).rejects.toThrow('The eSewa callback signature is invalid');
    expect(harness.gateway.verifyPayment).not.toHaveBeenCalled();
  });

  it('keeps a pending provider response pending', async () => {
    const harness = createPaymentHarness({
      gatewayResponse: { ...providerSuccess, status: 'PENDING' },
    });

    await expect(
      harness.service.verifyPayment({ transactionUuid: paymentId }),
    ).rejects.toBeInstanceOf(PaymentNotConfirmedError);
    expect(harness.paymentStatus).toBe('PENDING');
    expect(harness.transaction.payment.updateMany).not.toHaveBeenCalled();
  });
});
