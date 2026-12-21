/**
 * eSewa ePay V2 API Types
 * Official Documentation: https://developer.esewa.com.np/pages/Epay
 */

export interface EsewaPaymentRequest {
  amount: string;
  tax_amount: string;
  total_amount: string;
  transaction_uuid: string;
  product_code: string;
  product_service_charge: string;
  product_delivery_charge: string;
  success_url: string;
  failure_url: string;
  signed_field_names: string;
  signature: string;
}

export interface EsewaPaymentResponse {
  transaction_code: string;
  status: string;
  total_amount: string;
  transaction_uuid: string;
  product_code: string;
  signed_field_names: string;
  signature: string;
  ref_id?: string;
}

export interface EsewaVerificationRequest {
  product_code: string;
  total_amount: string;
  transaction_uuid: string;
}

export interface EsewaVerificationResponse {
  product_code: string;
  total_amount: string;
  transaction_uuid: string;
  status: 'COMPLETE' | 'PENDING' | 'FAILED';
  ref_id?: string;
  message?: string;
}

export interface EsewaConfig {
  merchantCode: string;
  secretKey: string;
  environment: 'development' | 'production';
  successUrl: string;
  failureUrl: string;
}

export const ESEWA_ENDPOINTS = {
  development: {
    payment: 'https://rc-epay.esewa.com.np/api/epay/main/v2/form',
    verification: 'https://rc-epay.esewa.com.np/api/epay/transaction/status',
  },
  production: {
    payment: 'https://epay.esewa.com.np/api/epay/main/v2/form',
    verification: 'https://epay.esewa.com.np/api/epay/transaction/status',
  },
} as const;
