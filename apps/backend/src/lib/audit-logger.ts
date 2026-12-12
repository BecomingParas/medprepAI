/**
 * Audit logger for payment and subscription events
 * Logs to console for now, can be extended to database/external service
 */

export type AuditEventType =
  | 'SUBSCRIPTION_CREATED'
  | 'SUBSCRIPTION_UPDATED'
  | 'PAYMENT_INITIATED'
  | 'PAYMENT_COMPLETED'
  | 'PAYMENT_FAILED'
  | 'PAYMENT_REFUNDED';

export interface AuditEventDetails {
  subscriptionId?: string;
  paymentId?: string;
  plan?: string;
  amount?: number;
  method?: string;
  status?: string;
  reason?: string;
  [key: string]: unknown;
}

/**
 * Log a payment-related audit event
 * @param userId - User who performed the action
 * @param eventType - Type of audit event
 * @param details - Additional event details
 */
export async function logPaymentEvent(
  userId: string,
  eventType: AuditEventType,
  details: AuditEventDetails,
): Promise<void> {
  try {
    const auditEntry = {
      timestamp: new Date().toISOString(),
      userId,
      eventType,
      ...details,
    };

    // Log to console (can be replaced with database/logging service)
    console.log('[Audit]', JSON.stringify(auditEntry));

    // TODO: Store in database if needed
    // await prisma.auditLog.create({ data: auditEntry });

    // TODO: Send to external logging service
    // await loggingService.send(auditEntry);
  } catch (error) {
    // Don't fail the operation if logging fails
    console.error('[Audit] Failed to log event:', error);
  }
}
