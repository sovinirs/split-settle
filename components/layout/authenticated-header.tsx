import { LogoutButton } from "@/components/logout-button";
import Link from "next/link";

export function AuthenticatedHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4 md:px-6">
        <Link
          href="/dashboard"
          className="text-lg font-semibold tracking-tight text-foreground"
        >
          Split Settle
        </Link>
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/saved-card"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            Saved card
          </Link>
          <Link
            href="/"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            Home
          </Link>
          <LogoutButton variant="outline" className="h-9 rounded-lg text-sm" />
        </div>
      </div>
    </header>
  );
}
