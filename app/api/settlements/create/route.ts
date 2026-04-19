import { feeCentsForBaseCents, fromCents, toCents } from "@/lib/money";
import { getStripe } from "@/lib/stripe/server";
import { createRouteClient } from "@/lib/supabase/route";
import { NextResponse } from "next/server";

type FeeBearer = "sender" | "recipient";

function isFeeBearer(v: unknown): v is FeeBearer {
  return v === "sender" || v === "recipient";
}

export async function POST(request: Request) {
  if (!process.env.STRIPE_SECRET_KEY) {
    return NextResponse.json(
      { error: "Stripe is not configured (STRIPE_SECRET_KEY)." },
      { status: 500 },
    );
  }

  let body: {
    creditorId?: string | number;
    baseAmount?: number;
    feeBearer?: FeeBearer;
    creditorDisplayName?: string;
  };

  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const creditorIdRaw = body.creditorId;
  const creditorId =
    typeof creditorIdRaw === "number"
      ? String(creditorIdRaw)
      : typeof creditorIdRaw === "string"
        ? creditorIdRaw
        : null;
  const baseAmount = body.baseAmount;
  const feeBearer = body.feeBearer;
  const creditorDisplayName =
    typeof body.creditorDisplayName === "string"
      ? body.creditorDisplayName.slice(0, 120)
      : null;

  if (!creditorId) {
    return NextResponse.json({ error: "creditorId is required." }, { status: 400 });
  }
  if (!Number.isFinite(baseAmount) || typeof baseAmount !== "number") {
    return NextResponse.json({ error: "baseAmount is required." }, { status: 400 });
  }
  if (!isFeeBearer(feeBearer)) {
    return NextResponse.json({ error: "feeBearer must be sender|recipient." }, { status: 400 });
  }

  // Safety: minimum $20 base amount.
  if (baseAmount < 20) {
    return NextResponse.json(
      { error: "Minimum settlement amount is $20." },
      { status: 400 },
    );
  }

  const baseCents = toCents(baseAmount);
  if (!Number.isFinite(baseCents) || baseCents <= 0) {
    return NextResponse.json({ error: "Invalid baseAmount." }, { status: 400 });
  }

  const feeCents = feeCentsForBaseCents(baseCents);
  const fixedFeeCents = 50;

  const totalChargeCents =
    feeBearer === "sender" ? baseCents + feeCents : baseCents;
  const payoutCents =
    feeBearer === "sender" ? baseCents : baseCents - feeCents;

  if (payoutCents <= 0) {
    return NextResponse.json(
      { error: "Settlement amount is too small after fees." },
      { status: 400 },
    );
  }

  const supabase = await createRouteClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: creditorReady, error: creditorRpcErr } = await supabase.rpc(
    "creditor_has_stripe_connect",
    { p_creditor_splitwise_id: creditorId },
  );

  if (creditorRpcErr) {
    return NextResponse.json({ error: creditorRpcErr.message }, { status: 500 });
  }

  if (!creditorReady) {
    return NextResponse.json(
      {
        error:
          "Ask your friend to connect their bank to receive payment.",
      },
      { status: 400 },
    );
  }

  const stripe = getStripe();

  // 1) Create settlement row first (status initiated).
  const insert = await supabase
    .from("settlements")
    .insert({
      debtor_user_id: user.id,
      creditor_user_id: creditorId,
      creditor_display_name: creditorDisplayName,
      currency: "usd",
      base_amount: fromCents(baseCents),
      fee_amount: fromCents(feeCents),
      fixed_fee: fromCents(fixedFeeCents),
      fee_bearer: feeBearer,
      total_charged: fromCents(totalChargeCents),
      payout_amount: fromCents(payoutCents),
      status: "initiated",
    })
    .select("id")
    .single();

  if (insert.error) {
    return NextResponse.json({ error: insert.error.message }, { status: 400 });
  }

  const settlementId = insert.data.id as string;

  // 2) Create PaymentIntent (confirm on client via PaymentElement).
  const pi = await stripe.paymentIntents.create({
    amount: totalChargeCents,
    currency: "usd",
    automatic_payment_methods: { enabled: true },
    metadata: {
      settlement_id: settlementId,
      debtor_user_id: user.id,
      creditor_user_id: creditorId,
      base_amount: String(fromCents(baseCents)),
      fee_amount: String(fromCents(feeCents)),
      fee_bearer: feeBearer,
    },
  });

  if (!pi.client_secret) {
    return NextResponse.json(
      { error: "Stripe did not return a client secret." },
      { status: 500 },
    );
  }

  const upd = await supabase
    .from("settlements")
    .update({ stripe_payment_intent_id: pi.id })
    .eq("id", settlementId);

  if (upd.error) {
    return NextResponse.json({ error: upd.error.message }, { status: 500 });
  }

  return NextResponse.json({
    clientSecret: pi.client_secret,
    settlementId,
  });
}

