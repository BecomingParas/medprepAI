import axios from 'axios';
import { EsewaSignature } from './esewa.signature';
import {
  EsewaConfig,
  EsewaPaymentRequest,
  EsewaVerificationRequest,
  EsewaVerificationResponse,
  ESEWA_ENDPOINTS,
} from './esewa.types';

export class EsewaService {
  private readonly config: EsewaConfig;

  constructor() {
    this.config = {
      merchantCode: process.env.ESEWA_MERCHANT_CODE || '',
      secretKey: process.env.ESEWA_SECRET_KEY || '',
      environment: (process.env.ESEWA_ENVIRONMENT as 'development' | 'production') || 'development',
      successUrl: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/payment/success`,
      failureUrl: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/payment/failure`,
    };

    console.log(
      `[EsewaService] Initialized in ${this.config.environment} mode with merchant: ${this.config.merchantCode}`,
    );
  }

  /**
   * Initiate payment and return form data for frontend
   */
  initiatePayment(
    transactionUuid: string,
    amount: number,
    taxAmount: number = 0,
    serviceCharge: number = 0,
    deliveryCharge: number = 0,
  ): {
    paymentUrl: string;
    formData: EsewaPaymentRequest;
  } {
    const totalAmount = amount + taxAmount + serviceCharge + deliveryCharge;

    // Generate signature
    const signature = EsewaSignature.generatePaymentSignature(
      totalAmount.toFixed(2),
      transactionUuid,
      this.config.merchantCode,
      this.config.secretKey,
    );

    const formData: EsewaPaymentRequest = {
      amount: amount.toFixed(2),
      tax_amount: taxAmount.toFixed(2),
      total_amount: totalAmount.toFixed(2),
      transaction_uuid: transactionUuid,
      product_code: this.config.merchantCode,
      product_service_charge: serviceCharge.toFixed(2),
      product_delivery_charge: deliveryCharge.toFixed(2),
      success_url: this.config.successUrl,
      failure_url: this.config.failureUrl,
      signed_field_names: 'total_amount,transaction_uuid,product_code',
      signature,
    };

    const paymentUrl =
      ESEWA_ENDPOINTS[this.config.environment].payment;

    console.log(
      `[EsewaService] Payment initiated for transaction: ${transactionUuid}, amount: NPR ${totalAmount}`,
    );

    return {
      paymentUrl,
      formData,
    };
  }

  /**
   * Verify payment with eSewa server
   */
  async verifyPayment(
    transactionUuid: string,
    totalAmount: number,
  ): Promise<EsewaVerificationResponse> {
    const verificationUrl =
      ESEWA_ENDPOINTS[this.config.environment].verification;

    const params: EsewaVerificationRequest = {
      product_code: this.config.merchantCode,
      total_amount: totalAmount.toFixed(2),
      transaction_uuid: transactionUuid,
    };

    try {
      console.log(
        `[EsewaService] Verifying payment for transaction: ${transactionUuid}`,
      );

      const response = await axios.get<EsewaVerificationResponse>(
        verificationUrl,
        {
          params,
          timeout: 10000, // 10 seconds
        },
      );

      console.log(
        `[EsewaService] Payment verification response: ${JSON.stringify(response.data)}`,
      );

      return response.data;
    } catch (error: any) {
      console.error(
        `[EsewaService] Payment verification failed for ${transactionUuid}:`,
        error.message,
      );

      throw new Error('Payment verification failed');
    }
  }

  /**
   * Verify callback signature
   */
  verifyCallbackSignature(
    transactionCode: string,
    status: string,
    totalAmount: string,
    transactionUuid: string,
    productCode: string,
    signature: string,
  ): boolean {
    const isValid = EsewaSignature.verifyCallbackSignature(
      transactionCode,
      status,
      totalAmount,
      transactionUuid,
      productCode,
      signature,
      this.config.secretKey,
    );

    if (!isValid) {
      console.warn(
        `[EsewaService] Invalid signature for transaction: ${transactionUuid}`,
      );
    }

    return isValid;
  }

  /**
   * Check if eSewa is configured
   */
  isConfigured(): boolean {
    return !!(this.config.merchantCode && this.config.secretKey);
  }

  /**
   * Get current environment
   */
  getEnvironment(): string {
    return this.config.environment;
  }
}
