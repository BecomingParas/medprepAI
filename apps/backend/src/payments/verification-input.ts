import type { VerifyPaymentDto } from './dto/verify-payment.dto.js';

function queryStringValue(query: unknown, key: string): string | undefined {
  if (typeof query !== 'object' || query === null || !(key in query)) {
    return undefined;
  }
  const value = Reflect.get(query, key);
  return typeof value === 'string' ? value : undefined;
}

export function paymentVerificationInput(query: unknown): VerifyPaymentDto {
  const transactionUuid = queryStringValue(query, 'transaction_uuid');
  if (!transactionUuid) {
    throw new Error('eSewa transaction_uuid is required');
  }
  return {
    transactionUuid,
    transactionCode: queryStringValue(query, 'transaction_code'),
    refId: queryStringValue(query, 'ref_id'),
    totalAmount: queryStringValue(query, 'total_amount'),
    signature: queryStringValue(query, 'signature'),
    status: queryStringValue(query, 'status'),
    productCode: queryStringValue(query, 'product_code'),
  };
}
