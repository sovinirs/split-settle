import { applyPaymentIntentSucceededToSettlement } from "@/lib/stripe/apply-payment-intent-succeeded-to-settlement";
import { getStripe } from "@/lib/stripe/server";
import { createRouteClient } from "@/lib/supabase/route";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

/**
 * After the client confirms payment, call this so the settlement row updates even if
 * the Stripe webhook is delayed or misconfigured (wrong URL / signing secret on Vercel).
 */
export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!id) {
    return NextResponse.json({ error: "Missing id." }, { status: 400 });
  }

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

  const { data: row, error } = await supabase
    .from("settlements")
    .select("id, debtor_user_id, stripe_payment_intent_id, status")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  if (!row) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  if (row.debtor_user_id !== user.id) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  if (!row.stripe_payment_intent_id) {
    return NextResponse.json(
      { error: "No PaymentIntent on this settlement yet." },
      { status: 400 },
    );
  }

  const stripe = getStripe();
  const pi = await stripe.paymentIntents.retrieve(row.stripe_payment_intent_id);

  if (pi.status !== "succeeded") {
    return NextResponse.json(
      {
        ok: false,
        paymentIntentStatus: pi.status,
        message:
          "Payment is not succeeded yet; keep polling or finish authentication if required.",
      },
      { status: 202 },
    );
  }

  const result = await applyPaymentIntentSucceededToSettlement(pi);
  return NextResponse.json(result.body, { status: result.status });
}
