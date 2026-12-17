# REIGN live payments

This upgrade replaces test checkout. A completed payment charges the customer. Keep the previous branch available for rollback. Deploy backend and frontend together. Old checkout clients will receive HTTP 410.

## Setup

- Use a Node backend with the existing backend dependencies and a transaction-capable MongoDB replica set or sharded cluster. Run node --test backend/routes/paymentChecks.test.mjs from the repository root.
- Configure RAZORPAY_KEY_ID (rzp_live_ prefix), RAZORPAY_KEY_SECRET and RAZORPAY_WEBHOOK_SECRET on the backend only. Generate an independent random webhook secret and enter the same value in the live dashboard. Never commit credentials. Restart or redeploy after changes.
- Set VITE_BACKENDURL to the backend origin without a trailing slash and rebuild the frontend. Use HTTPS. Allow Razorpay Checkout in any content security policy.
- Enable automatic capture in the live dashboard. Subscribe to payment.captured, order.paid and payment.failed at https://YOUR-BACKEND/api/razorpay/webhook. Preserve raw JSON bytes through any proxy or serverless adapter. Confirm signature validation and HTTP 204 delivery in the dashboard.
- Before opening checkout to customers, verify the exact amount on a controlled purchase, the captured payment in Razorpay, one paid and confirmed order, one stock deduction and the updated cart. Replaying the captured event must leave inventory unchanged. Check cancellation and failure paths. A localhost URL cannot receive public webhooks.

## Operations

- The backend recalculates prices, assumes free shipping and INR, and uses one gateway order per unchanged cart revision. If delivery details change after opening Checkout, check for an earlier debit first. Edit the cart to begin a new checkout.
- A failed attempt can later succeed. If verification is delayed, check the dashboard and order before paying again. Reconcile pending and failed orders against captured payments, especially after downtime. Retry missed signed events. Never ship on the strength of a browser callback alone.
- Stock is checked at capture, without advance reservation. Monitor orders with paymentReview true and the backend log for paid orders requiring review. They remain pending and cannot be shipped through the status API. Resolve stock or refund manually through Razorpay and reconcile the database. Cancellation does not refund a payment. Refunds, disputes and cleanup of abandoned orders are manual.
- Before rolling back, disable checkout and reconcile open transactions. Keep webhook processing available for late captures.

Official integration guide https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/integration-steps/
Webhook verification https://razorpay.com/docs/webhooks/validate-test/
