import axios from 'axios';
import { EsewaSignature } from './esewa.signature';
import {
  EsewaConfig,
  EsewaPaymentRequest,
  EsewaVerificationRequest,
  EsewaVerificationResponse,
  ESEWA_ENDPOINTS,
} from './esewa.types';

export class EsewaVerificationUnavailableError extends Error {
  constructor() {
    super('eSewa is temporarily unavailable; the payment remains pending.');
    this.name = 'EsewaVerificationUnavailableError';
  }
}

export class EsewaVerificationResponseError extends Error {
  constructor() {
    super('eSewa returned a verification response that does not match the payment.');
    this.name = 'EsewaVerificationResponseError';
  }
}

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
    taxAmount = 0,
    serviceCharge = 0,
    deliveryCharge = 0,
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

    console.log(
      `[EsewaService] Verifying payment for transaction: ${transactionUuid}`,
    );
    let verified: EsewaVerificationResponse;
    try {
      const response = await axios.get<EsewaVerificationResponse>(
        verificationUrl,
        { params, timeout: 10000 },
      );
      verified = response.data;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      console.error(
        `[EsewaService] Payment verification failed for ${transactionUuid}:`,
        message,
      );
      throw new EsewaVerificationUnavailableError();
    }

    const verifiedAmount = Number(verified.total_amount);
    if (
      !['COMPLETE', 'PENDING', 'FAILED'].includes(verified.status) ||
      verified.transaction_uuid !== transactionUuid ||
      verified.product_code !== this.config.merchantCode ||
      !Number.isFinite(verifiedAmount) ||
      verifiedAmount.toFixed(2) !== totalAmount.toFixed(2)
    ) {
      throw new EsewaVerificationResponseError();
    }

    console.log(
      `[EsewaService] Payment verification response: ${JSON.stringify(verified)}`,
    );
    return verified;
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
