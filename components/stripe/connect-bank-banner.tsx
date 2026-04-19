"use client";

import { Button } from "@/components/ui/button";
import { useState } from "react";
import { toast } from "sonner";

type Props = {
  /** When true, user has a Stripe Connect account id saved (onboarding may still be incomplete). */
  hasStripeAccount: boolean;
};

export function ConnectBankBanner({ hasStripeAccount }: Props) {
  const [loading, setLoading] = useState(false);

  async function connect() {
    setLoading(true);
    try {
      const createRes = await fetch("/api/stripe/connect/create-account", {
        method: "POST",
      });
      const createData = (await createRes.json()) as { error?: string };
      if (!createRes.ok) {
        throw new Error(createData.error ?? "Could not create Connect account.");
      }

      const onboardRes = await fetch("/api/stripe/connect/onboard", {
        method: "POST",
      });
      const onboardData = (await onboardRes.json()) as { url?: string; error?: string };
      if (!onboardRes.ok) {
        throw new Error(onboardData.error ?? "Could not start bank onboarding.");
      }
      if (!onboardData.url) {
        throw new Error("Missing onboarding URL.");
      }
      window.location.href = onboardData.url;
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Something went wrong.");
      setLoading(false);
    }
  }

  if (hasStripeAccount) {
    return (
      <p className="rounded-md border-2 border-border bg-[hsl(var(--accent))] px-4 py-3 text-sm font-semibold text-[hsl(var(--accent-foreground))] shadow-[4px_4px_0_0_hsl(var(--border))]">
        Bank connected ✅
      </p>
    );
  }

  return (
    <div className="rounded-md border-2 border-border bg-card px-4 py-3 shadow-[4px_4px_0_0_hsl(var(--border))]">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm font-semibold text-foreground">
          Connect your bank to receive money
        </p>
        <Button
          type="button"
          className="h-10 shrink-0 rounded-md"
          disabled={loading}
          onClick={() => void connect()}
        >
          {loading ? "Loading…" : "Connect Bank"}
        </Button>
      </div>
    </div>
  );
}
