"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Elements,
  PaymentElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { useRouter } from "next/navigation";
import { useState } from "react";

const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? "";
const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

function formatBrand(brand: string | null): string {
  if (!brand) return "Card";
  return brand.slice(0, 1).toUpperCase() + brand.slice(1).toLowerCase();
}

type SavedCard = { brand: string | null; last4: string | null };

type Props = {
  initialCard: SavedCard | null;
  bannerOk: boolean;
  bannerError: string | null;
};

function SetupCardForm({ onCancel }: { onCancel: () => void }) {
  const stripe = useStripe();
  const elements = useElements();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!stripe || !elements) return;

    setSubmitting(true);
    setMessage(null);

    const base =
      typeof window !== "undefined" ? window.location.origin : "";

    const { error, setupIntent } = await stripe.confirmSetup({
      elements,
      confirmParams: {
        return_url: `${base}/saved-card`,
      },
      redirect: "if_required",
    });

    if (error) {
      setMessage(error.message ?? "Could not save card.");
      setSubmitting(false);
      return;
    }

    if (setupIntent?.status === "succeeded" && setupIntent.id) {
      const res = await fetch("/api/stripe/complete-setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ setupIntentId: setupIntent.id }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setMessage(data.error ?? "Could not save card.");
        setSubmitting(false);
        return;
      }
      router.replace("/saved-card?ok=1");
      router.refresh();
      return;
    }

    setSubmitting(false);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label>Card</Label>
        <PaymentElement />
      </div>
      {message ? (
        <p className="text-sm text-destructive" role="alert">
          {message}
        </p>
      ) : null}
      <div className="flex flex-wrap gap-2 pt-2">
        <Button type="submit" disabled={!stripe || submitting} className="rounded-xl">
          {submitting ? "Saving…" : "Save card"}
        </Button>
        <Button
          type="button"
          variant="outline"
          className="rounded-xl"
          disabled={submitting}
          onClick={onCancel}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}

export function SavedCardClient({
  initialCard,
  bannerOk,
  bannerError,
}: Props) {
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [startError, setStartError] = useState<string | null>(null);

  async function startSetup() {
    setStartError(null);
    try {
      const res = await fetch("/api/stripe/create-setup-intent", {
        method: "POST",
      });
      const data = (await res.json()) as {
        clientSecret?: string;
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error ?? "Could not start card setup.");
      }
      if (!data.clientSecret) {
        throw new Error("Missing client secret from server.");
      }
      setClientSecret(data.clientSecret);
    } catch (e) {
      setStartError(e instanceof Error ? e.message : "Something went wrong.");
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
          Saved card
        </h1>
        <p className="mt-2 text-sm text-muted-foreground md:text-base">
          Add a card on file for settlements. Uses Stripe{" "}
          <span className="whitespace-nowrap">SetupIntent</span> (no charge when
          saving).
        </p>
      </div>

      {bannerOk ? (
        <p className="rounded-md border-2 border-border bg-[hsl(var(--accent))] px-4 py-3 text-sm font-semibold text-[hsl(var(--accent-foreground))] shadow-[4px_4px_0_0_hsl(var(--border))]">
          Card saved successfully.
        </p>
      ) : null}

      {bannerError ? (
        <p className="rounded-md border-2 border-border bg-[hsl(var(--destructive))] px-4 py-3 text-sm font-semibold text-[hsl(var(--destructive-foreground))] shadow-[4px_4px_0_0_hsl(var(--border))]">
          {bannerError}
        </p>
      ) : null}

      {!stripePromise ? (
        <Card className="rounded-md border-border">
          <CardHeader>
            <CardTitle className="text-lg">Stripe not configured</CardTitle>
            <CardDescription>
              Set{" "}
              <code className="rounded bg-muted px-1">
                NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
              </code>{" "}
              and{" "}
              <code className="rounded bg-muted px-1">STRIPE_SECRET_KEY</code>{" "}
              in your environment.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <Card className="rounded-md border-border">
          <CardHeader>
            <CardTitle className="text-lg">Payment method</CardTitle>
            <CardDescription>
              {initialCard?.last4
                ? `${formatBrand(initialCard.brand)} ending in ${initialCard.last4}`
                : "No card on file yet."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {startError ? (
              <p className="text-sm text-destructive" role="alert">
                {startError}
              </p>
            ) : null}

            {!clientSecret ? (
              <Button
                type="button"
                className="rounded-md"
                onClick={startSetup}
              >
                {initialCard?.last4 ? "Replace card" : "Add card"}
              </Button>
            ) : (
              <Elements
                stripe={stripePromise}
                options={{
                  clientSecret,
                  appearance: { theme: "stripe" },
                }}
              >
                <SetupCardForm onCancel={() => setClientSecret(null)} />
              </Elements>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
