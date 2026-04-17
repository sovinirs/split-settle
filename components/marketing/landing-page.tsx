"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  ArrowRight,
  Check,
  Menu,
  Sparkles,
  Wallet,
  X,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

const steps = [
  "Create an account (Supabase auth)",
  "Connect Splitwise (OAuth) to load friends + balances",
  "Review totals across currencies",
  "Save a card with Stripe SetupIntent (no charge)",
  "Keep a payment method ready for future settlements",
];

const why = [
  "See who owes you vs. what you owe, fast",
  "Keep a card on file for quick collection flows",
  "Built for shared trips, dinners, and group bookings",
];

const faqs = [
  {
    q: "What does Split Settle do today?",
    a: "Today you can sign in, connect Splitwise to view balances, and save a card using Stripe SetupIntents. The app stores your Splitwise OAuth token server-side and your saved card metadata in Supabase.",
  },
  {
    q: "Do you support Splitwise OAuth?",
    a: "Yes. After signing in, connect Splitwise from the Dashboard. The app stores your per-user access token in Supabase and calls the Splitwise API to load friends and balances.",
  },
  {
    q: "Does saving a card charge me?",
    a: "No. Saving a card uses a Stripe SetupIntent, which stores a payment method for later without charging.",
  },
  {
    q: "Do you run automated settlements yet?",
    a: "Not yet. The codebase includes the foundation (Splitwise balances + saved payment method). The next step is creating PaymentIntents server-side to collect payments using the saved `payment_method` id.",
  },
];

export function LandingPage({ signedIn }: { signedIn: boolean }) {
  const [open, setOpen] = useState(false);
  const primaryHref = signedIn ? "/dashboard" : "/auth/sign-up";
  const secondaryHref = signedIn ? "/saved-card" : "/auth/login";

  return (
    <div className="min-h-svh bg-[hsl(var(--background))] text-foreground">
      <header className="sticky top-0 z-50 border-b border-border/50 bg-background/85 backdrop-blur-lg">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="text-lg font-semibold tracking-tight text-foreground"
          >
            Split Settle
          </Link>
          <nav className="hidden items-center gap-8 md:flex">
            <a
              href="#how"
              className="text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              How it works
            </a>
            <a
              href="#why"
              className="text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              Why use it
            </a>
            <a
              href="#faq"
              className="text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              FAQ
            </a>
            <Button asChild size="sm" className="rounded-md px-5">
              <Link href={primaryHref}>{signedIn ? "Open dashboard" : "Get started"}</Link>
            </Button>
          </nav>
          <button
            type="button"
            className="rounded-md p-2.5 text-muted-foreground hover:bg-muted md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
        {open ? (
          <div className="border-t border-border/60 px-4 py-4 md:hidden">
            <div className="flex flex-col gap-2">
              <a
                href="#how"
                className="rounded-xl px-3 py-3 text-sm font-medium hover:bg-muted"
                onClick={() => setOpen(false)}
              >
                How it works
              </a>
              <a
                href="#why"
                className="rounded-xl px-3 py-3 text-sm font-medium hover:bg-muted"
                onClick={() => setOpen(false)}
              >
                Why use it
              </a>
              <a
                href="#faq"
                className="rounded-xl px-3 py-3 text-sm font-medium hover:bg-muted"
                onClick={() => setOpen(false)}
              >
                FAQ
              </a>
              <Button asChild className="mt-2 h-12 rounded-xl">
                <Link href={primaryHref} onClick={() => setOpen(false)}>
                  {signedIn ? "Open dashboard" : "Get started"}
                </Link>
              </Button>
            </div>
          </div>
        ) : null}
      </header>

      <main>
        <section className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6 sm:pb-24 sm:pt-16">
          <div className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <div className="space-y-6">
              <p className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
                <Sparkles className="size-3.5" />
                Live app · Splitwise + Stripe
              </p>
              <h1 className="text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl lg:text-[3.25rem]">
                Know what you owe, and be ready to pay
              </h1>
              <p className="max-w-xl text-lg text-muted-foreground sm:text-xl">
                Split Settle connects to Splitwise to show balances and lets you
                save a card with Stripe for future collection flows.
              </p>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <Button
                  asChild
                  size="lg"
                  className="h-14 rounded-md px-8 text-base font-semibold"
                >
                  <Link href={primaryHref}>
                    {signedIn ? "Open dashboard" : "Create account"}
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="h-14 rounded-md border-border/80 px-8 text-base"
                >
                  <Link href={secondaryHref}>
                    {signedIn ? "Saved card" : "Sign in"}
                  </Link>
                </Button>
              </div>
            </div>

            <Card className="overflow-hidden rounded-lg border-border/70">
              <CardHeader className="border-b border-border/60 bg-muted/30 pb-4">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-base font-semibold">
                    What you get
                  </CardTitle>
                  <span className="rounded-md border-2 border-border bg-[hsl(var(--secondary))] px-2.5 py-0.5 text-xs font-black text-[hsl(var(--secondary-foreground))] shadow-[2px_2px_0_0_hsl(var(--border))]">
                    Splitwise-ready
                  </span>
                </div>
              </CardHeader>
              <CardContent className="space-y-4 p-5 sm:p-6">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Dashboard
                  </p>
                  <p className="text-lg font-semibold">Balances at a glance</p>
                  <p className="text-sm text-muted-foreground">
                    Totals + friends with open balances
                  </p>
                </div>
                <div className="space-y-2 rounded-md bg-muted/40 p-4">
                  {[
                    { name: "Sam", detail: "owes you $42.50" },
                    { name: "Taylor", detail: "you owe $18.00" },
                    { name: "Jordan", detail: "settled" },
                  ].map((row) => (
                    <div
                      key={row.name}
                      className="flex items-center justify-between text-sm"
                    >
                      <span>{row.name}</span>
                      <span className="tabular-nums text-muted-foreground">
                        {row.detail}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-2 rounded-md border-2 border-dashed border-border bg-primary/10 px-4 py-3 text-sm text-foreground">
                  <Wallet className="size-4 shrink-0" />
                  <span className="font-medium">Saved card · Stripe SetupIntent</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        <section
          id="how"
          className="border-y border-border/60 bg-muted/25 py-16 sm:py-20"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              How it works
            </h2>
            <p className="mt-2 max-w-2xl text-muted-foreground">
              A simple flow built for real group trips and shared bills.
            </p>
            <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {steps.map((text, i) => (
                <li key={text}>
                  <div className="flex h-full flex-col rounded-md border-2 border-border bg-background p-5">
                    <span className="mb-3 flex size-9 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                      {i + 1}
                    </span>
                    <p className="font-medium leading-snug">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="why" className="py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Why use it
            </h2>
            <ul className="mt-8 grid gap-4 sm:grid-cols-3">
              {why.map((item) => (
                <li
                  key={item}
                  className="flex gap-3 rounded-md border-2 border-border bg-card p-5"
                >
                  <Check className="mt-0.5 size-5 shrink-0 text-primary" />
                  <span className="text-sm font-medium leading-relaxed sm:text-base">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section
          id="faq"
          className="border-t border-border/60 bg-muted/20 py-16 sm:py-20"
        >
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              FAQ
            </h2>
            <div className="mt-8 space-y-3">
              {faqs.map((f) => (
                <details
                  key={f.q}
                  className="group rounded-md border-2 border-border bg-background px-5 py-4"
                >
                  <summary
                    className={cn(
                      "cursor-pointer list-none font-medium outline-none",
                      "marker:content-none [&::-webkit-details-marker]:hidden",
                    )}
                  >
                    <span className="flex items-center justify-between gap-2">
                      {f.q}
                      <span className="text-muted-foreground transition group-open:rotate-45">
                        +
                      </span>
                    </span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {f.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="pb-20 pt-4 sm:pb-28">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <Card className="rounded-lg border-2 border-border bg-secondary p-8 sm:p-10">
              <div className="mx-auto max-w-xl text-center">
                <h2 className="text-2xl font-semibold sm:text-3xl">
                  Ready to connect your Splitwise?
                </h2>
                <p className="mt-3 text-muted-foreground">
                  Sign in, connect Splitwise, and save a card for future
                  collection flows.
                </p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
                  <Button
                    asChild
                    size="lg"
                    className="h-14 rounded-md px-10 text-base font-semibold"
                  >
                    <Link href={primaryHref}>
                      {signedIn ? "Open dashboard" : "Create account"}
                    </Link>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    size="lg"
                    className="h-14 rounded-md px-10 text-base"
                  >
                    <Link href={secondaryHref}>
                      {signedIn ? "Saved card" : "Sign in"}
                    </Link>
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/60 py-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <p className="font-semibold">Split Settle</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Splitwise balances + saved card (Stripe)
            </p>
          </div>
          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
            <Link href="/auth/login" className="hover:text-foreground">
              Sign in
            </Link>
            <Link href="/auth/sign-up" className="hover:text-foreground">
              Sign up
            </Link>
            <a href="#faq" className="hover:text-foreground">
              FAQ
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
