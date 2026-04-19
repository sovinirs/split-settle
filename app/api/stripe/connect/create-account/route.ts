import { getStripe } from "@/lib/stripe/server";
import { createRouteClient } from "@/lib/supabase/route";
import { NextResponse } from "next/server";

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

  if (profile?.stripe_account_id) {
    return NextResponse.json({ accountId: profile.stripe_account_id });
  }

  const stripe = getStripe();
  const account = await stripe.accounts.create({
    type: "express",
    capabilities: {
      transfers: { requested: true },
    },
    metadata: { supabase_user_id: user.id },
  });

  // Single upsert: a profile row may already exist (saved card, Splitwise sync) even when
  // the earlier select missed it (RLS) or two requests race — insert-only would hit pkey.
  const { error: upsertErr } = await supabase.from("profiles").upsert(
    {
      id: user.id,
      email: user.email ?? null,
      stripe_account_id: account.id,
    },
    { onConflict: "id" },
  );

  if (upsertErr) {
    return NextResponse.json({ error: upsertErr.message }, { status: 500 });
  }

  return NextResponse.json({ accountId: account.id });
}
