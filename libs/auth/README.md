# Authentication library

`@sass-project/auth` owns the Better Auth server configuration and server-side
session/permission checks. Import server APIs from the package root and the
browser-only client from `@sass-project/auth/client`.

The server reads `BETTER_AUTH_SECRET` (at least 32 characters),
`BETTER_AUTH_URL`, and `FRONTEND_ORIGINS`. `GOOGLE_CLIENT_ID` and
`GOOGLE_CLIENT_SECRET` are an optional pair. Verification, password-reset, and
Contact form email delivery use Brevo SMTP and require `BREVO_SMTP_USER`,
`BREVO_SMTP_KEY`, and `CONTACT_FROM_EMAIL`. The sender address must be verified
in Brevo; `CONTACT_EMAIL` is the Contact form destination inbox.
Sign-up verification uses a six-digit code that expires after 10 minutes; users
must then sign in with their password.

After registration, users enter the six-digit code on the same page. They can
request another code after the resend cooldown. Email delivery may run as a
background task, so a successful sign-up response does not guarantee delivery.
If a code does not arrive, verify the Brevo SMTP configuration and sender
address, then check the auth service logs; do not expose SMTP credentials in
client errors or logs.

New accounts always receive the `student` role. Role input is disabled in
Better Auth and server authorization reads the role from the persisted user
record. Bootstrap a verified account as the first superadmin by setting
`BOOTSTRAP_SUPERADMIN_EMAIL` and running `yarn db:seed`.

The Better Auth rate limiter is enabled with stricter sign-in, sign-up, and
recovery limits. Its default storage is process-local; multi-instance
deployments should connect Better Auth secondary storage before switching the
rate limiter to that backend.
