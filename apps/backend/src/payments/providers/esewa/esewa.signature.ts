import * as crypto from 'crypto';

/**
 * eSewa HMAC-SHA256 Signature Generator
 * Official Algorithm: https://developer.esewa.com.np/pages/Epay
 */

export class EsewaSignature {
  /**
   * Generate signature for payment initiation
   * Message format: "total_amount,transaction_uuid,product_code"
   */
  static generatePaymentSignature(
    totalAmount: string,
    transactionUuid: string,
    productCode: string,
    secretKey: string,
  ): string {
    const message = `total_amount=${totalAmount},transaction_uuid=${transactionUuid},product_code=${productCode}`;
    
    return crypto
      .createHmac('sha256', secretKey)
      .update(message)
      .digest('base64');
  }

  /**
   * Verify signature from eSewa callback
   */
  static verifyCallbackSignature(
    transactionCode: string,
    status: string,
    totalAmount: string,
    transactionUuid: string,
    productCode: string,
    receivedSignature: string,
    secretKey: string,
  ): boolean {
    const message = `transaction_code=${transactionCode},status=${status},total_amount=${totalAmount},transaction_uuid=${transactionUuid},product_code=${productCode},signed_field_names=transaction_code,status,total_amount,transaction_uuid,product_code`;
    
    const expectedSignature = crypto
      .createHmac('sha256', secretKey)
      .update(message)
      .digest('base64');
    
    return expectedSignature === receivedSignature;
  }

  /**
   * Generate signature for verification request
   */
  static generateVerificationSignature(
    productCode: string,
    totalAmount: string,
    transactionUuid: string,
    secretKey: string,
  ): string {
    const message = `product_code=${productCode},total_amount=${totalAmount},transaction_uuid=${transactionUuid}`;
    
    return crypto
      .createHmac('sha256', secretKey)
      .update(message)
      .digest('base64');
  }
}
