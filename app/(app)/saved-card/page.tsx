import { SavedCardClient } from "@/components/billing/saved-card-client";
import { persistPaymentMethodFromSetupIntent } from "@/lib/stripe/persist-setup-intent";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function SavedCardPage({ searchParams }: PageProps) {
  const sp = await searchParams;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const setupIntentId =
    typeof sp.setup_intent === "string" ? sp.setup_intent : null;

  if (setupIntentId) {
    if (!process.env.STRIPE_SECRET_KEY) {
      redirect(
        `/saved-card?err=${encodeURIComponent("Stripe is not configured.")}`,
      );
    }
    const result = await persistPaymentMethodFromSetupIntent(
      supabase,
      setupIntentId,
      user.id,
    );
    if (!result.ok) {
      redirect(`/saved-card?err=${encodeURIComponent(result.error)}`);
    }
    redirect("/saved-card?ok=1");
  }

  const bannerOk = sp.ok === "1";
  const bannerError =
    typeof sp.err === "string"
      ? sp.err
      : Array.isArray(sp.err)
        ? sp.err[0]
        : null;

  const { data: pm } = await supabase
    .from("payment_methods")
    .select("brand, last4")
    .eq("user_id", user.id)
    .maybeSingle();

  return (
    <SavedCardClient
      initialCard={pm}
      bannerOk={bannerOk}
      bannerError={bannerError}
    />
  );
}
