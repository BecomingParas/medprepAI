# Payment Implementation Status

This document describes the active payment implementation. It replaces earlier setup notes that referenced unused NestJS scaffolding and unsafe placeholder identities.

## Active implementation

- Payment routes are registered in `apps/backend/src/main.ts`.
- `POST /api/payments/initiate` requires an authenticated session. The server loads the subscription, verifies ownership and active status, and derives the amount from the stored subscription price.
- `GET /api/payments/verify` handles the eSewa return callback. The backend parses provider fields, validates the callback signature when supplied, and independently verifies the transaction ID, merchant, amount, and status with eSewa's server before completing it.
- `GET /api/payments/:id` requires authentication and retrieves the caller's payment through `PaymentsService`.
- `apps/backend/src/payments/payments.service.ts` owns payment and subscription state transitions. Successful payment completion is transactional, locks the subscription row, checks ownership and amount/currency, rejects conflicting completed payments, activates the subscription, and records an audit event.
- Repeated verification of an already-completed payment is idempotent. An unconfirmed provider response leaves the payment pending; a failed provider response does not activate the subscription.
- eSewa integration is implemented in `apps/backend/src/payments/providers/esewa/`. Khalti verification and refunds are not implemented.

## Automated coverage

Payment unit tests are in `apps/backend-e2e/src/unit/payments.unit.spec.ts`. They exercise callback parsing and provider-response validation, as well as payment verification behavior using test doubles. These tests do not contact eSewa or require a production database.

## Operational cautions

- Do not use `prisma migrate reset`, `db push --force-reset`, or any destructive database command against an existing database.
- Review migration SQL and confirm the intended database before applying schema changes. The implementation work described here did not create or apply a database migration.
- Configure eSewa credentials through the application's environment configuration. Never place production secrets in this document or source control.
- Do not treat a frontend success redirect as proof of payment. Only the server-verified provider response may complete a payment or count toward confirmed revenue.
- Do not describe the payment flow as production-ready until database-backed integration tests, migration review, and sandbox-provider verification have been completed.
