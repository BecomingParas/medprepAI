export enum PaymentMethod {
  ESEWA = 'ESEWA',
  KHALTI = 'KHALTI',
  IMEPAY = 'IMEPAY',
  FONEPAY = 'FONEPAY',
  BANK_TRANSFER = 'BANK_TRANSFER',
}

export interface InitiatePaymentDto {
  subscriptionId: string;
  amount: number;
  method: PaymentMethod;
  taxAmount?: number;
  serviceCharge?: number;
  deliveryCharge?: number;
  returnUrl?: string;
}
