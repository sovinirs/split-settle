import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
          Dashboard
        </h1>
        <p className="mt-2 text-sm text-muted-foreground md:text-base">
          You’re signed in. Build your product features here.
        </p>
      </div>
      <Card className="rounded-2xl border-border/80">
        <CardHeader>
          <CardTitle className="text-lg">Starter</CardTitle>
          <CardDescription>
            This page is intentionally minimal. Add routes under{" "}
            <code className="rounded bg-muted px-1 text-xs">app/(app)/</code>{" "}
            and shared UI under{" "}
            <code className="rounded bg-muted px-1 text-xs">components/</code>.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Auth forms live in{" "}
          <code className="rounded bg-muted px-1 text-xs">components/</code>{" "}
          (e.g. <code className="rounded bg-muted px-1 text-xs">login-form</code>
          ). The marketing site is{" "}
          <code className="rounded bg-muted px-1 text-xs">app/page.tsx</code>{" "}
          and{" "}
          <code className="rounded bg-muted px-1 text-xs">
            components/marketing/
          </code>
          .
        </CardContent>
      </Card>
    </div>
  );
}
