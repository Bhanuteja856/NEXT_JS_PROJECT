# Deployment & Production Configuration Guide

This document lists the step-by-step instructions to deploy the **Automated Digital Coupon Management & Verification System (Sakleshpur Fest 2026)** on Vercel, configure Supabase Storage, and test payment processing in Sandbox mode.

---

## 1. Supabase Setup & Policies

### A. Database Schema
Run the SQL migration script from [`supabase/schema.sql`](./supabase/schema.sql) in your Supabase SQL Editor. This will automatically create:
1. The `coupons` table.
2. Optimization indexes.
3. Row Level Security (RLS) policies.
4. Column-level permissions restricting sensitive contact information from public access.
5. The `create_coupon_record` atomic transaction function.

### B. Storage Configuration
The migration script automatically inserts the `coupon-passes` bucket. You must ensure the storage bucket has Row Level Security (RLS) enabled (default in Supabase). 

The following policies are included in `schema.sql` to handle pass image hosting:
1. **Public Read Access**: Anyone can download pass PNGs.
   * Target: `storage.objects` table.
   * Allowed operations: `SELECT` only.
   * Condition: `bucket_id = 'coupon-passes'`.
2. **Service Role Write Access**: Backend code can upload generated PNG passes.
   * Target: `storage.objects` table.
   * Allowed operations: `ALL` (insert, update, delete).
   * Condition: `bucket_id = 'coupon-passes'` for `service_role`.

---

## 2. Vercel Deployment

Deploy the Next.js App Router application to Vercel:

1. Push your repository to GitHub / GitLab / Bitbucket.
2. Log in to [Vercel](https://vercel.com) and click **Add New Project** -> Select your repository.
3. In the **Environment Variables** section, copy and configure all variables from `.env.local`:

| Variable | Description | Example / Recommended Value |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Base API endpoint for your database | `https://yourprojectid.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public client database key | `sb_publishable_...` |
| `SUPABASE_SERVICE_ROLE_KEY` | Secret backend service role key | `sb_secret_...` *(Keep Secret!)* |
| `RAZORPAY_KEY_ID` | Razorpay API Public identifier | `rzp_test_...` (Sandbox) or `rzp_live_...` |
| `RAZORPAY_KEY_SECRET` | Razorpay API Secret key | `your-razorpay-key-secret` |
| `RAZORPAY_WEBHOOK_SECRET` | Key used to verify signature payloads | `your-chosen-webhook-secret-phrase` |
| `RESEND_API_KEY` | Resend email SDK authorization key | `re_...` |
| `NEXT_PUBLIC_APP_URL` | The public base domain URL of your app | `https://sakleshpurfest.vercel.app` (No trailing slash) |
| `ADMIN_SECRET_KEY` | Security key for volunteer check-ins | `type-a-strong-gate-passcode` |

4. Click **Deploy**. Vercel will build the project and output a production URL.

---

## 3. Razorpay Integration (Sandbox Testing)

To test booking passes locally and in production before taking payments:

### A. API Keys
1. Switch to **Test Mode** on your [Razorpay Dashboard](https://dashboard.razorpay.com).
2. Go to **Account & Settings** -> **API Keys** -> Generate Test keys.
3. Configure `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in your environment.

### B. Webhook Configuration
1. Go to **Account & Settings** -> **Webhooks** on Razorpay.
2. Click **Add New Webhook**.
3. **Webhook URL**:
   * For production: `https://your-vercel-domain.com/api/payment/webhook`
   * For local testing: Run an ngrok tunnel on port 3000 (`ngrok http 3000`) and use: `https://your-ngrok-subdomain.ngrok-free.app/api/payment/webhook`
4. **Secret**: Enter a secret phrase (e.g. `sakleshpurfest_secret_2026`). Set this exact value as `RAZORPAY_WEBHOOK_SECRET` in your env.
5. **Active Events**: Select `payment.captured` and click **Save**.

### C. Testing checkout
1. Go to your app URL `/buy` and fill in your registration details.
2. When the Razorpay modal loads, select **Card** as the payment method.
3. Use the following official Razorpay Sandbox card details:
   * **Card Number**: `4111 1111 1111 1111` (Visa Test Card)
   * **Expiry**: Any future date (e.g. `12 / 29`)
   * **CVV**: `123`
   * **OTP**: `123456` (on the dummy bank page)
4. Upon clicking submit, the modal will close and the page will redirect you to the success screen where your coupon ticket downloads instantly!

---

## 4. Resend Domain Verification (Production Emailing)

To prevent emails from going to spam folders or hitting sandbox limitations in production:

1. Sign in to your [Resend Dashboard](https://resend.com).
2. Go to **Domains** -> click **Add Domain**.
3. Enter your event website domain (e.g. `sakleshpurfest.in`).
4. Copy the generated DNS records (DKIM and SPF) and paste them into your domain name registrar account (GoDaddy, Namecheap, Route 53, etc.).
5. Wait for the status to switch to **Verified**.
6. Update the sender address in [`lib/services/email.ts`](./lib/services/email.ts) from `onboarding@resend.dev` to `tickets@yourdomain.com`.
