# Split Settle

Next.js app with a **marketing landing page**, **Supabase auth** (login, sign-up, forgot / update password), and a **minimal dashboard** after sign-in.

## Run locally

```bash
npm install
cp .env.example .env.local
# Add your Supabase URL and anon/publishable key
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Unauthenticated users hitting `/dashboard` are redirected to `/auth/login` (see `proxy.ts` + `lib/supabase/proxy.ts`).

## Project layout

| Area | Path |
| --- | --- |
| Landing | `app/page.tsx`, `components/marketing/` |
| Auth UI shell | `components/layout/marketing-shell.tsx`, `app/auth/layout.tsx` |
| Auth forms | `components/login-form.tsx`, `sign-up-form.tsx`, `forgot-password-form.tsx`, `update-password-form.tsx` |
| Signed-in shell | `components/layout/authenticated-header.tsx`, `app/(app)/layout.tsx` |
| Dashboard (Splitwise friends + balances) | `app/(app)/dashboard/page.tsx` |
| Saved card (Stripe) | `app/(app)/saved-card/page.tsx`, `app/api/stripe/*`, `components/billing/saved-card-client.tsx` |
| Splitwise OAuth + API | `app/api/splitwise/*`, `lib/splitwise/*` |
| Supabase clients | `lib/supabase/client.ts`, `server.ts`, `proxy.ts` |
| UI primitives | `components/ui/` |

Reusable pieces you can extend: `components/ui/*`, `theme-switcher.tsx`, `env-var-warning.tsx`, `lib/utils.ts`.

## Supabase

Configure **redirect URLs** in the dashboard for your local URL (e.g. `http://localhost:3000/auth/confirm`, `http://localhost:3000/auth/update-password`, `http://localhost:3000/dashboard`).

Email confirmation uses `app/auth/confirm/route.ts` and defaults to redirecting to `/dashboard`.

## Splitwise

1. **Apply the migration** so `splitwise_credentials` exists: run SQL from `supabase/migrations/20260407000000_splitwise_credentials.sql` in the Supabase SQL editor, or use your usual migration workflow.
2. In the [Splitwise apps](https://secure.splitwise.com/apps) portal, create an app and set the **callback URL** to exactly  
   `{your NEXT_PUBLIC_APP_URL}/api/splitwise/callback`  
   (e.g. `http://localhost:3000/api/splitwise/callback` for local dev).
3. Set `SPLITWISE_CONSUMER_KEY`, `SPLITWISE_CONSUMER_SECRET`, and `NEXT_PUBLIC_APP_URL` in `.env.local` (see `.env.example`).

After sign-in, open **Dashboard** → **Connect Splitwise**. The app stores each user’s OAuth access token in `splitwise_credentials` (server-side only) and loads friends plus total “owed to you” / “you owe” from the Splitwise API.

**Security:** If consumer keys or tokens were ever pasted in chat or committed, rotate them in the Splitwise portal and update env vars. The static “API key” from the portal is not used for per-user OAuth; each user authorizes via OAuth and gets their own bearer token.

## Stripe (saved card)

Uses a **SetupIntent** (Stripe’s API for saving a payment method without charging). When you’re ready to **collect a payment**, create a **PaymentIntent** server-side and confirm it with the saved `payment_method` id from `public.payment_methods`.

1. Add `STRIPE_SECRET_KEY` and `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` to `.env.local` (see `.env.example`).
2. Ensure `public.payment_methods` and `public.profiles` exist (with `profiles.stripe_customer_id` — see `supabase/migrations/20260329000000_profiles_stripe_customer.sql`).
3. Open **Saved card** in the app header (`/saved-card`), add a card, and confirm the row appears in `payment_methods`.

For local testing, use [Stripe test cards](https://docs.stripe.com/testing) (e.g. `4242 4242 4242 4242`).
