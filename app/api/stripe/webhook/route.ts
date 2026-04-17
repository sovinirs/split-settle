import { createAdminClient } from "@/lib/supabase/admin";
import { getStripe } from "@/lib/stripe/server";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return NextResponse.json(
      { error: "Missing STRIPE_WEBHOOK_SECRET." },
      { status: 500 },
    );
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing Stripe signature." }, { status: 400 });
  }

  const stripe = getStripe();
  const payload = await request.text();

  let event: ReturnType<typeof stripe.webhooks.constructEvent>;
  try {
    event = stripe.webhooks.constructEvent(payload, signature, webhookSecret);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Invalid signature.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }

  const supabase = createAdminClient();

  if (event.type === "payment_intent.succeeded") {
    const pi = event.data.object;
    const settlementId = pi.metadata?.settlement_id;
    const piId = pi.id;

    if (!settlementId) {
      return NextResponse.json({ ok: true, ignored: "missing_settlement_id" });
    }

    const { data: existing, error: selErr } = await supabase
      .from("settlements")
      .select("id,status,stripe_payment_intent_id")
      .eq("id", settlementId)
      .maybeSingle();

    if (selErr) {
      return NextResponse.json({ error: selErr.message }, { status: 500 });
    }
    if (!existing) {
      return NextResponse.json({ ok: true, ignored: "settlement_not_found" });
    }

    // Idempotency: only transition once.
    if (existing.status === "payment_succeeded") {
      return NextResponse.json({ ok: true, idempotent: true });
    }

    // Extra safety: ensure webhook PI matches record (if present).
    if (existing.stripe_payment_intent_id && existing.stripe_payment_intent_id !== piId) {
      return NextResponse.json({ ok: true, ignored: "pi_mismatch" });
    }

    const { error: updErr } = await supabase
      .from("settlements")
      .update({
        status: "payment_succeeded",
        stripe_payment_intent_id: existing.stripe_payment_intent_id ?? piId,
      })
      .eq("id", settlementId);

    if (updErr) {
      return NextResponse.json({ error: updErr.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  }

  if (event.type === "payment_intent.payment_failed") {
    const pi = event.data.object;
    const settlementId = pi.metadata?.settlement_id;
    const piId = pi.id;

    if (!settlementId) {
      return NextResponse.json({ ok: true, ignored: "missing_settlement_id" });
    }

    const { data: existing, error: selErr } = await supabase
      .from("settlements")
      .select("id,status,stripe_payment_intent_id")
      .eq("id", settlementId)
      .maybeSingle();

    if (selErr) {
      return NextResponse.json({ error: selErr.message }, { status: 500 });
    }
    if (!existing) {
      return NextResponse.json({ ok: true, ignored: "settlement_not_found" });
    }

    if (existing.status === "payment_failed") {
      return NextResponse.json({ ok: true, idempotent: true });
    }

    if (existing.stripe_payment_intent_id && existing.stripe_payment_intent_id !== piId) {
      return NextResponse.json({ ok: true, ignored: "pi_mismatch" });
    }

    const { error: updErr } = await supabase
      .from("settlements")
      .update({
        status: "payment_failed",
        stripe_payment_intent_id: existing.stripe_payment_intent_id ?? piId,
      })
      .eq("id", settlementId);

    if (updErr) {
      return NextResponse.json({ error: updErr.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ ok: true, ignored: "unhandled_event" });
}

