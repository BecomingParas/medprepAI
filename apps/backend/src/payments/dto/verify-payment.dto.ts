export interface VerifyPaymentDto {
  transactionUuid: string;
  transactionCode?: string;
  refId?: string;
  totalAmount?: number;
  signature?: string;
  status?: string;
  productCode?: string;
}
