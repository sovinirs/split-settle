import { stripeAppBaseUrl } from "@/lib/app-url";
import { getStripe } from "@/lib/stripe/server";
import { createRouteClient } from "@/lib/supabase/route";
import { NextResponse } from "next/server";

/**
 * Creates a Stripe Account Link for Express onboarding.
 * Authenticated user only — body user_id is ignored (use session).
 */
export async function POST() {
  if (!process.env.STRIPE_SECRET_KEY) {
    return NextResponse.json(
      { error: "Stripe is not configured (STRIPE_SECRET_KEY)." },
      { status: 500 },
    );
  }

  const supabase = await createRouteClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("stripe_account_id")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile?.stripe_account_id) {
    return NextResponse.json(
      { error: "Create a Connect account first (POST /api/stripe/connect/create-account)." },
      { status: 400 },
    );
  }

  const base = stripeAppBaseUrl();
  const stripe = getStripe();

  const accountLink = await stripe.accountLinks.create({
    account: profile.stripe_account_id,
    refresh_url: `${base}/dashboard`,
    return_url: `${base}/dashboard`,
    type: "account_onboarding",
  });

  return NextResponse.json({ url: accountLink.url });
}
