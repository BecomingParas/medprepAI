export interface VerifyPaymentDto {
  transactionUuid: string;
  transactionCode?: string;
  refId?: string;
  totalAmount?: string;
  signature?: string;
  status?: string;
  productCode?: string;
}
