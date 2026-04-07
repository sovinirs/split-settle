import { getStripe } from "@/lib/stripe/server";
import type { SupabaseClient } from "@supabase/supabase-js";

const META_USER = "supabase_user_id";

export type PersistResult =
  | { ok: true }
  | { ok: false; error: string; code?: string };

/**
 * After a SetupIntent succeeds, store payment method in Supabase (and detach previous).
 * Call only when the intent status is succeeded (or after retrieve confirms it).
 */
export async function persistPaymentMethodFromSetupIntent(
  supabase: SupabaseClient,
  setupIntentId: string,
  userId: string,
): Promise<PersistResult> {
  const stripe = getStripe();
  let si: Awaited<ReturnType<typeof stripe.setupIntents.retrieve>>;

  try {
    si = await stripe.setupIntents.retrieve(setupIntentId);
  } catch {
    return { ok: false, error: "Could not verify setup.", code: "retrieve_failed" };
  }

  if (si.status !== "succeeded") {
    return {
      ok: false,
      error: `Setup not complete (status: ${si.status}).`,
      code: "not_succeeded",
    };
  }

  if (si.metadata?.[META_USER] !== userId) {
    return { ok: false, error: "This setup does not belong to your account.", code: "forbidden" };
  }

  const paymentMethodId =
    typeof si.payment_method === "string"
      ? si.payment_method
      : si.payment_method?.id;

  if (!paymentMethodId) {
    return { ok: false, error: "No payment method on setup.", code: "no_pm" };
  }

  const customerId =
    typeof si.customer === "string" ? si.customer : si.customer?.id;

  if (!customerId) {
    return { ok: false, error: "Missing Stripe customer on setup.", code: "no_customer" };
  }

  let pm: Awaited<ReturnType<typeof stripe.paymentMethods.retrieve>>;
  try {
    pm = await stripe.paymentMethods.retrieve(paymentMethodId);
  } catch {
    return { ok: false, error: "Could not load card details.", code: "pm_retrieve_failed" };
  }

  if (pm.type !== "card" || !pm.card) {
    return { ok: false, error: "Only card payment methods are supported.", code: "not_card" };
  }

  const { data: existing } = await supabase
    .from("payment_methods")
    .select("stripe_payment_method_id")
    .eq("user_id", userId)
    .maybeSingle();

  if (
    existing?.stripe_payment_method_id &&
    existing.stripe_payment_method_id !== paymentMethodId
  ) {
    try {
      await stripe.paymentMethods.detach(existing.stripe_payment_method_id);
    } catch {
      /* ignore detach errors (already detached, etc.) */
    }
  }

  const { data: prof } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", userId)
    .maybeSingle();

  if (prof) {
    const { error: u } = await supabase
      .from("profiles")
      .update({ stripe_customer_id: customerId })
      .eq("id", userId);
    if (u) {
      return { ok: false, error: u.message, code: "profile_update_failed" };
    }
  } else {
    const { error: ins } = await supabase.from("profiles").insert({
      id: userId,
      stripe_customer_id: customerId,
    });
    if (ins) {
      return { ok: false, error: ins.message, code: "profile_insert_failed" };
    }
  }

  const { error: upsertPm } = await supabase.from("payment_methods").upsert(
    {
      user_id: userId,
      stripe_customer_id: customerId,
      stripe_payment_method_id: paymentMethodId,
      brand: pm.card.brand ?? null,
      last4: pm.card.last4 ?? null,
    },
    { onConflict: "user_id" },
  );

  if (upsertPm) {
    return { ok: false, error: upsertPm.message, code: "db_upsert_failed" };
  }

  return { ok: true };
}
