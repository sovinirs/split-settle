"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { feeCentsForBaseCents, formatUsd, fromCents, toCents } from "@/lib/money";
import { PaymentElement, Elements, useElements, useStripe } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { toast } from "sonner";
import { useEffect, useMemo, useState } from "react";

type FeeBearer = "sender" | "recipient";

const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? "";
const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function useSettlementStatus(settlementId: string | null, enabled: boolean) {
  const [status, setStatus] = useState<string | null>(null);
  const [details, setDetails] = useState<{
    status: string;
    payout_status?: string;
    total_charged: number;
    payout_amount: number;
    base_amount: number;
    fee_amount: number;
    fee_bearer: FeeBearer;
  } | null>(null);

  useEffect(() => {
    if (!settlementId || !enabled) return;
    let cancelled = false;
    let t: number | null = null;

    async function poll() {
      try {
        const res = await fetch(`/api/settlements/${settlementId}`, { cache: "no-store" });
        const data = (await res.json()) as {
          status: string;
          payout_status?: string;
          total_charged: number;
          payout_amount: number;
          base_amount: number;
          fee_amount: number;
          fee_bearer: FeeBearer;
          error?: string;
        };
        if (!res.ok) throw new Error(data?.error ?? "Could not load settlement status.");
        if (cancelled) return;
        setStatus(data.status ?? null);
        setDetails(data);
        if (
          data.status === "completed" ||
          data.status === "payment_succeeded" ||
          data.status === "payment_failed"
        ) {
          return;
        }
      } catch {
        // Ignore transient poll errors.
      }
      t = window.setTimeout(poll, 1500);
    }

    void poll();
    return () => {
      cancelled = true;
      if (t) window.clearTimeout(t);
    };
  }, [settlementId, enabled]);

  return { status, details };
}

function PaymentStep({
  clientSecret,
  settlementId,
  onDone,
}: {
  clientSecret: string;
  settlementId: string;
  onDone: () => void;
}) {
  return (
    <Elements
      stripe={stripePromise}
      options={{
        clientSecret,
        appearance: { theme: "stripe" },
      }}
    >
      <PaymentInner settlementId={settlementId} onDone={onDone} />
    </Elements>
  );
}

function PaymentInner({
  settlementId,
  onDone,
}: {
  settlementId: string;
  onDone: () => void;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  const { status, details } = useSettlementStatus(settlementId, processing);

  useEffect(() => {
    if (status === "completed") {
      toast.success("Payment successful. Money is on the way to your friend.");
      onDone();
    }
    if (status === "payment_succeeded") {
      toast.error(
        "Your card was charged, but sending funds to your friend failed. Please contact support.",
      );
      setProcessing(false);
      onDone();
    }
    if (status === "payment_failed") {
      setMessage("Payment failed. Please try again.");
      setProcessing(false);
    }
  }, [status, onDone]);

  async function confirm() {
    if (!stripe || !elements) return;
    setConfirming(true);
    setMessage(null);

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: typeof window !== "undefined" ? window.location.href : undefined,
      },
      redirect: "if_required",
    });

    if (error) {
      setMessage(error.message ?? "Could not confirm payment.");
      setConfirming(false);
      return;
    }

    setConfirming(false);
    setProcessing(true);

    // Nudge server to update the settlement row immediately. The Stripe webhook can lag or
    // fail if the endpoint URL/signing secret on Vercel does not match Stripe Dashboard.
    void fetch(`/api/settlements/${settlementId}/finalize`, { method: "POST" }).catch(
      () => {
        /* polling still applies when webhook succeeds later */
      },
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <p className="text-sm font-semibold">Payment</p>
        <div className="rounded-md border-2 border-border bg-card p-3 shadow-[4px_4px_0_0_hsl(var(--border))]">
          <PaymentElement />
        </div>
      </div>

      {details ? (
        <div className="rounded-md border-2 border-border bg-background p-3 text-sm shadow-[4px_4px_0_0_hsl(var(--border))]">
          <p className="font-black">Breakdown</p>
          <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1">
            <span className="text-muted-foreground">Base</span>
            <span className="text-right font-semibold">{formatUsd(details.base_amount)}</span>
            <span className="text-muted-foreground">Fee</span>
            <span className="text-right font-semibold">{formatUsd(details.fee_amount)}</span>
            <span className="text-muted-foreground">Charged</span>
            <span className="text-right font-semibold">{formatUsd(details.total_charged)}</span>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Status: <span className="font-semibold text-foreground">{details.status}</span>
          </p>
        </div>
      ) : null}

      {message ? (
        <p className="rounded-md border-2 border-border bg-[hsl(var(--destructive))] px-3 py-2 text-sm font-semibold text-[hsl(var(--destructive-foreground))]">
          {message}
        </p>
      ) : null}

      <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
        <Button
          type="button"
          onClick={confirm}
          disabled={!stripe || !elements || confirming || processing}
          className="h-11 w-full sm:w-auto"
        >
          {processing ? "Processing payment…" : confirming ? "Confirming…" : "Confirm & Pay"}
        </Button>
      </div>
    </div>
  );
}

export function FriendSettlementActions({
  friendId,
  friendName,
  currency,
  amount,
  creditorCanReceivePayout,
}: {
  friendId: number;
  friendName: string;
  currency: string;
  /** Signed amount from Splitwise: positive => they owe you; negative => you owe them. */
  amount: number;
  /** Creditor has Stripe Connect saved (Splitwise id match). */
  creditorCanReceivePayout: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [feeBearer, setFeeBearer] = useState<FeeBearer>("sender");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [settlementId, setSettlementId] = useState<string | null>(null);

  const baseAmount = Math.abs(amount);
  const baseCents = useMemo(() => toCents(baseAmount), [baseAmount]);
  const feeCents = useMemo(() => feeCentsForBaseCents(baseCents), [baseCents]);
  const fee = fromCents(feeCents);

  const senderPaysTotal = round2(baseAmount + fee);
  const recipientReceivesIfRecipientPaysFee = round2(baseAmount - fee);

  const canSettle =
    currency === "USD" &&
    baseAmount >= 20 &&
    (feeBearer === "sender" || recipientReceivesIfRecipientPaysFee > 0);

  const isTheyOweYou = amount > 0;
  const isYouOweThem = amount < 0;

  function reset() {
    setFeeBearer("sender");
    setCreating(false);
    setCreateError(null);
    setClientSecret(null);
    setSettlementId(null);
  }

  async function createSettlement() {
    setCreating(true);
    setCreateError(null);
    try {
      const res = await fetch("/api/settlements/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          creditorId: friendId,
          creditorDisplayName: friendName,
          baseAmount,
          feeBearer,
        }),
      });
      const data = (await res.json()) as { error?: string; clientSecret?: string; settlementId?: string };
      if (!res.ok) throw new Error(data.error ?? "Could not start settlement.");
      if (!data.clientSecret || !data.settlementId) throw new Error("Missing settlement response.");
      setClientSecret(data.clientSecret);
      setSettlementId(data.settlementId);
    } catch (e) {
      setCreateError(e instanceof Error ? e.message : "Something went wrong.");
      setCreating(false);
      return;
    }
    setCreating(false);
  }

  if (isTheyOweYou) {
    return (
      <Button
        type="button"
        size="sm"
        onClick={() => toast("Coming soon")}
        className="h-10"
      >
        Request to Settle
      </Button>
    );
  }

  if (!isYouOweThem) return null;

  return (
    <>
      <Button type="button" size="sm" onClick={() => setOpen(true)} className="h-10">
        Settle Up
      </Button>

      <Dialog
        open={open}
        onOpenChange={(v) => {
          setOpen(v);
          if (!v) reset();
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Settle Up</DialogTitle>
            <DialogDescription>
              You owe <span className="font-semibold text-foreground">{friendName}</span>. Choose how to handle the processing fee.
              <span className="block text-xs text-muted-foreground">
                Fee is recalculated server-side. Minimum settlement is $20. USD only.
              </span>
            </DialogDescription>
          </DialogHeader>

          {!creditorCanReceivePayout ? (
            <div className="rounded-md border-2 border-border bg-[hsl(var(--secondary))] p-3 text-sm font-semibold text-foreground shadow-[4px_4px_0_0_hsl(var(--border))]">
              Ask your friend to connect their bank to receive payment. They need a Split Settle
              account, Splitwise connected, and bank onboarding in Stripe.
            </div>
          ) : null}

          {currency !== "USD" ? (
            <div className="rounded-md border-2 border-border bg-[hsl(var(--secondary))] p-3 text-sm font-semibold text-foreground shadow-[4px_4px_0_0_hsl(var(--border))]">
              This balance is in {currency}. Settlements currently support USD only.
            </div>
          ) : null}

          {!clientSecret ? (
            <div className="space-y-4">
              <div className="rounded-md border-2 border-border bg-background p-3 text-sm shadow-[4px_4px_0_0_hsl(var(--border))]">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Base amount</span>
                  <span className="font-black">{formatUsd(baseAmount)}</span>
                </div>
                <div className="mt-1 flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Estimated fee</span>
                  <span className="font-semibold">{formatUsd(fee)}</span>
                </div>
              </div>

              <fieldset className="space-y-3">
                <legend className="text-sm font-black">Fee handling</legend>

                <label className="flex cursor-pointer items-start gap-3 rounded-md border-2 border-border bg-card p-3 shadow-[4px_4px_0_0_hsl(var(--border))]">
                  <input
                    type="radio"
                    name="fee"
                    className="mt-1"
                    checked={feeBearer === "sender"}
                    onChange={() => setFeeBearer("sender")}
                  />
                  <div className="min-w-0">
                    <p className="font-semibold">I will cover the processing fee</p>
                    <p className="text-sm text-muted-foreground">
                      You pay <span className="font-semibold text-foreground">{formatUsd(senderPaysTotal)}</span>. They receive{" "}
                      <span className="font-semibold text-foreground">{formatUsd(baseAmount)}</span>.
                    </p>
                  </div>
                </label>

                <label className="flex cursor-pointer items-start gap-3 rounded-md border-2 border-border bg-card p-3 shadow-[4px_4px_0_0_hsl(var(--border))]">
                  <input
                    type="radio"
                    name="fee"
                    className="mt-1"
                    checked={feeBearer === "recipient"}
                    onChange={() => setFeeBearer("recipient")}
                  />
                  <div className="min-w-0">
                    <p className="font-semibold">Split / pass fee to recipient (they receive less)</p>
                    <p className="text-sm text-muted-foreground">
                      You pay <span className="font-semibold text-foreground">{formatUsd(baseAmount)}</span>. They receive{" "}
                      <span className="font-semibold text-foreground">
                        {formatUsd(recipientReceivesIfRecipientPaysFee)}
                      </span>.
                    </p>
                  </div>
                </label>
              </fieldset>

              {createError ? (
                <p className="rounded-md border-2 border-border bg-[hsl(var(--destructive))] px-3 py-2 text-sm font-semibold text-[hsl(var(--destructive-foreground))]">
                  {createError}
                </p>
              ) : null}

              <DialogFooter>
                <Button
                  type="button"
                  onClick={createSettlement}
                  disabled={
                    creating || !canSettle || !stripePromise || !creditorCanReceivePayout
                  }
                  className="h-11 w-full sm:w-auto"
                >
                  {creating ? "Starting…" : "Confirm & Pay"}
                </Button>
              </DialogFooter>
            </div>
          ) : settlementId ? (
            <PaymentStep
              clientSecret={clientSecret}
              settlementId={settlementId}
              onDone={() => {
                // keep modal open briefly; user can close.
              }}
            />
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}

