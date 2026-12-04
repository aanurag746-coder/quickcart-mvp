# QUICKCART MVP — Gaya, Bihar

A bilingual (English/Hindi), mobile-first customer storefront starter for QUICKCART.
The project is a web-first MVP that can later be wrapped as an Android app using
Capacitor or rebuilt in Flutter after the business workflow is validated.

## Included
- Responsive customer storefront
- English / Hindi language toggle
- Product search and category filtering
- Shopping cart and quantity controls
- Checkout UI with COD selection
- Demo products when Supabase is not configured
- Optional live product catalogue from Supabase
- PostgreSQL schema for users, addresses, stores, products, inventory, orders,
  order items, payments, delivery zones and delivery assignments
- PWA manifest starter

## Requirements
- Node.js 20.9 or newer
- npm
- A Supabase project (optional for the first local demo)

## Run locally
1. Extract the ZIP.
2. Open a terminal in the `quickcart-mvp` folder.
3. Install dependencies:

   ```bash
   npm install
   ```

4. Create `.env.local` by copying `.env.example`.
5. For demo mode, leave the Supabase values blank.
6. Start the development server:

   ```bash
   npm run dev
   ```

7. Open http://localhost:3000

## Connect Supabase
1. Create a Supabase project.
2. Open SQL Editor in the Supabase dashboard.
3. Run `supabase/schema.sql`.
4. Copy the Project URL and anon/public key into `.env.local`:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_ANON_KEY
   ```

5. Add products in the `products` table. `price_paise` uses paise:
   - ₹60 = 6000
   - ₹149 = 14900
6. Restart `npm run dev`.

The storefront reads active products from Supabase when configured and falls back
to sample products if the database is empty or unavailable.

## Important current limitations
This is an MVP frontend starter, not a live commerce system:
- Checkout currently creates a local demo reference only. It does NOT create a database order.
- UPI / online payment is intentionally not enabled until a payment gateway and
  trusted server-side order/payment flow are implemented.
- COD is a demo selection only; no real order is submitted.
- Customer authentication, OTP, address persistence, admin login, shop portal,
  rider portal, live inventory reservation, notifications and maps are not yet
  implemented.
- The delivery fee is a demo value; configure real delivery pricing by zone.
- The 30-minute promise must be based on real stock, store acceptance, rider
  availability and travel estimates. Do not advertise guaranteed delivery yet.

## Production implementation order
1. Supabase Auth with phone OTP and profile creation.
2. Server-side order creation (Next.js Route Handler) with validation and
   transactional stock reservation. Use a database function/RPC or transaction.
3. Admin dashboard with role-checked server actions.
4. Partner shop inventory and order acceptance.
5. Rider portal and assignment workflow.
6. Razorpay (or other approved provider) server-side order creation and
   signature/webhook verification.
7. Order notifications, refunds, cancellation and audit logs.
8. Security review, backups, monitoring and pilot testing.

## Security
- The Supabase anon key is intended for browser use when Row Level Security is
  correctly configured.
- Never put a Supabase `service_role` key in `NEXT_PUBLIC_*` variables or client code.
- Do not allow clients to set order totals, payment status, roles, stock counts or
  delivery assignments.
- The SQL deliberately does not grant public order-creation permissions.
- Have the RLS policies and order transaction reviewed before accepting real orders.

## Android path
For a low-cost first release, deploy the responsive website and make it installable
as a PWA. For a Play Store Android package later, add Capacitor after testing the
web app on real Android devices. Play Store publication, signing, privacy policy
and developer account requirements are separate launch tasks.

## Build an Android APK using only a phone

See `PHONE-APK-GUIDE.md`. This repository includes a GitHub Actions workflow that builds a debug APK in the cloud. It is a testing build, not a Play Store-signed release. The checkout remains a demo and does not process live payments or create real orders.
