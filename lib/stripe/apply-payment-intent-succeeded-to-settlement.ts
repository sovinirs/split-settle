import { createAdminClient } from "@/lib/supabase/admin";
import { toCents } from "@/lib/money";
import { getStripe } from "@/lib/stripe/server";
import type Stripe from "stripe";

export type ApplyPiResponse = { status: number; body: Record<string, unknown> };

/**
 * Shared by Stripe webhooks and POST /api/settlements/[id]/finalize so the DB
 * updates even when webhook delivery lags or is misconfigured.
 */
export async function applyPaymentIntentSucceededToSettlement(
  pi: Stripe.PaymentIntent,
): Promise<ApplyPiResponse> {
  const settlementId = pi.metadata?.settlement_id;
  const piId = pi.id;

  if (!settlementId) {
    return { status: 200, body: { ok: true, ignored: "missing_settlement_id" } };
  }

  const supabase = createAdminClient();
  const stripe = getStripe();

  const { data: row, error: selErr } = await supabase
    .from("settlements")
    .select(
      "id,status,payout_status,stripe_payment_intent_id,creditor_user_id,payout_amount",
    )
    .eq("id", settlementId)
    .maybeSingle();

  if (selErr) {
    return { status: 500, body: { error: selErr.message } };
  }
  if (!row) {
    return { status: 200, body: { ok: true, ignored: "settlement_not_found" } };
  }

  if (row.payout_status === "sent" || row.status === "completed") {
    return { status: 200, body: { ok: true, idempotent: true } };
  }

  if (row.stripe_payment_intent_id && row.stripe_payment_intent_id !== piId) {
    return { status: 200, body: { ok: true, ignored: "pi_mismatch" } };
  }

  if (row.status === "payment_succeeded" && row.payout_status === "failed") {
    return { status: 200, body: { ok: true, ignored: "payout_failed_final" } };
  }

  if (row.status !== "initiated") {
    return { status: 200, body: { ok: true, ignored: "unexpected_status" } };
  }

  const { data: creditor, error: credErr } = await supabase
    .from("profiles")
    .select("stripe_account_id")
    .eq("splitwise_user_id", row.creditor_user_id)
    .maybeSingle();

  if (credErr) {
    return { status: 500, body: { error: credErr.message } };
  }

  const stripeAccountId = creditor?.stripe_account_id ?? null;
  const piIdFinal = row.stripe_payment_intent_id ?? piId;

  if (!stripeAccountId) {
    await supabase
      .from("settlements")
      .update({
        status: "payment_succeeded",
        payout_status: "failed",
        stripe_payment_intent_id: piIdFinal,
      })
      .eq("id", settlementId);

    console.error(
      JSON.stringify({
        event: "payout_missing_creditor_account",
        settlementId,
        creditor_user_id: row.creditor_user_id,
      }),
    );
    return { status: 200, body: { ok: true, warning: "no_creditor_connect" } };
  }

  const payoutCents = toCents(Number(row.payout_amount));
  if (!Number.isFinite(payoutCents) || payoutCents <= 0) {
    await supabase
      .from("settlements")
      .update({
        status: "payment_succeeded",
        payout_status: "failed",
        stripe_payment_intent_id: piIdFinal,
      })
      .eq("id", settlementId);

    console.error(
      JSON.stringify({
        event: "payout_invalid_amount",
        settlementId,
        payout_cents: payoutCents,
      }),
    );
    return { status: 200, body: { ok: true, warning: "invalid_payout" } };
  }

  let transferId: string;
  try {
    const transfer = await stripe.transfers.create(
      {
        amount: payoutCents,
        currency: "usd",
        destination: stripeAccountId,
        metadata: { settlement_id: settlementId },
      },
      { idempotencyKey: `transfer_settlement_${settlementId}` },
    );
    transferId = transfer.id;
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    console.error(
      JSON.stringify({
        event: "stripe_transfer_failed",
        settlementId,
        error: msg,
      }),
    );
    await supabase
      .from("settlements")
      .update({
        status: "payment_succeeded",
        payout_status: "failed",
        stripe_payment_intent_id: piIdFinal,
      })
      .eq("id", settlementId);
    return { status: 200, body: { ok: true, warning: "transfer_failed" } };
  }

  console.info(
    JSON.stringify({
      event: "stripe_transfer_succeeded",
      settlementId,
      transfer_id: transferId,
      amount_cents: payoutCents,
      destination: stripeAccountId,
    }),
  );

  const { error: updErr } = await supabase
    .from("settlements")
    .update({
      status: "completed",
      payout_status: "sent",
      stripe_payment_intent_id: piIdFinal,
      stripe_transfer_id: transferId,
    })
    .eq("id", settlementId);

  if (updErr) {
    return { status: 500, body: { error: updErr.message } };
  }

  return { status: 200, body: { ok: true } };
}
