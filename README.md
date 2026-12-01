# Korlance 3-Month Training & Internship Portal

Full-stack registration, two-stage Razorpay UPI payment, automated email & PDF receipt, certificate verification, and admin management application built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Prisma**, and **Neon PostgreSQL**.

## Brand Asset
Place your Korlance `"K"` logo image at `public/logo.png` (until added, the UI gracefully renders a matching blue-purple `"K"` badge).

---

## Environment Variables (`.env.local` & Vercel Dashboard)

Copy `.env.example` to `.env.local` locally and add these exact variable names in **Vercel Project Settings -> Environment Variables**:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Neon PostgreSQL connection string (`?sslmode=require`) |
| `NEXT_PUBLIC_APP_URL` | Full app URL (`http://localhost:3000` locally, `https://your-app.vercel.app` in prod) |
| `RAZORPAY_KEY_ID` | Razorpay Key ID (`rzp_test_...` for Test Mode, `rzp_live_...` for Live Mode) |
| `RAZORPAY_KEY_SECRET` | Razorpay Key Secret |
| `RAZORPAY_WEBHOOK_SECRET` | Razorpay Webhook Signing Secret (from Razorpay Dashboard -> Webhooks) |
| `SESSION_SECRET` | Random 32+ character secret for signing Admin & OTP cookies |
| `RESEND_API_KEY` | Resend API key for transactional emails & PDF receipts |
| `EMAIL_FROM` | Verified sender address (e.g., `Korlance <noreply@yourdomain.com>`) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | Optional Nodemailer Gmail fallback (only used if `RESEND_API_KEY` is omitted) |
| `TURNSTILE_SITE_KEY` | Cloudflare Turnstile Site Key |
| `TURNSTILE_SECRET_KEY` | Cloudflare Turnstile Secret Key |
| `ADMIN_EMAIL` | Admin login email |
| `ADMIN_PASSWORD` | Admin password (plaintext or bcrypt hash starting with `$2b$`) |
| `ADMIN_OTP_REQUIRED` | Optional `"true"` / `"false"` for 2FA email OTP on admin login |

---

## Local Setup

```bash
npm install
cp .env.example .env.local   # fill in your values locally
npx prisma migrate deploy
npm run dev
```

---

## Razorpay Webhook Setup

1. In **Razorpay Dashboard -> Account & Settings -> Webhooks -> Add New Webhook**:
   - **Webhook URL**: `https://<your-vercel-domain>/api/razorpay/webhook`
   - **Secret**: set a strong secret and save the exact same value as `RAZORPAY_WEBHOOK_SECRET`.
   - **Active Events**: select **`payment.captured`**, **`order.paid`**, and **`payment.failed`**.
2. **Security rule**: Only the verified webhook endpoint (`/api/razorpay/webhook`) marks payments as paid and updates registration statuses. Client redirects and `return_url` query strings are never trusted.

---

## Test Checklist (Including UPI Test on Phone)

1. **Test Mode Keys**: Confirm `RAZORPAY_KEY_ID` starts with `rzp_test_` and Webhook URL points to your live Vercel URL (or ngrok URL for local testing).
2. **Landing Page (`/`)**: Verify pricing, 16 domains, Online vs Offline Bengaluru address, stipend terms, and mobile sticky Enroll button.
3. **Stage 1 Registration (`/register`)**:
   - Test validation (non-`@gmail.com` rejected, invalid mobile rejected, unchecked boxes rejected).
   - Submit valid form -> Razorpay Checkout opens.
   - **UPI Test on Phone / Desktop**: In Razorpay Test Mode, choose **UPI**, enter `success@razorpay` (or test UPI ID / scan QR in test flow) -> complete payment.
   - Confirm `/payment/status` polls, receives webhook confirmation, fires confetti, and displays your `KOR-YYYY-XXXXXX` Registration ID.
   - Confirm Stage 1 email arrived for student and admin (`korlance256@gmail.com`).
4. **Stage 2 OTP & Program Fee (`/pay/[registrationId]`)**:
   - Open Stage 2 link -> verify Gmail OTP -> verify Stage 2 fee matches Online/Offline (and adjustment toggle if enabled).
   - Pay Stage 2 via Razorpay Test UPI (`success@razorpay`) -> confirm status turns `ENROLLED`, PDF receipt downloads cleanly listing both payment IDs, and enrolment email includes the PDF attachment.
5. **Admin Dashboard (`/admin`)**:
   - Log in at `/admin/login`.
   - Verify stats, filters, CSV export, manual status update + audit log, email resend, certificate generation, and `/verify/[certificateId]`.
   - Test toggling `"Adjust registration amount against program fee"` in `/admin/settings`.

---

## Checklist to Switch to Razorpay LIVE Mode

1. Complete Razorpay KYC & verify UPI is enabled on your live Razorpay merchant account.
2. In **Razorpay Dashboard (Live Mode)**:
   - Generate Live API Keys (`rzp_live_...`).
   - Create a Live Webhook pointing to `https://<your-production-domain>/api/razorpay/webhook` with `payment.captured`, `order.paid`, and `payment.failed` events.
3. Update **Vercel Environment Variables** (Production):
   - Replace `RAZORPAY_KEY_ID` with `rzp_live_...`.
   - Replace `RAZORPAY_KEY_SECRET` with your live key secret.
   - Replace `RAZORPAY_WEBHOOK_SECRET` with your live webhook secret.
   - Verify `NEXT_PUBLIC_APP_URL`, `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`, `RESEND_API_KEY`, `EMAIL_FROM`, `SESSION_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` (use a strong bcrypt hash in production!).
4. Redeploy on Vercel (`vercel --prod`) and run one real ₹1 test/live verification or Stage 1 test registration with refund afterward to verify live webhook delivery end-to-end.
