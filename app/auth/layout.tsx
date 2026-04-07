import { MarketingShell } from "@/components/layout/marketing-shell";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <MarketingShell homeHref="/">
      <div className="flex min-h-[calc(100svh-9.5rem)] w-full flex-col items-center justify-center py-6 md:min-h-[calc(100svh-5.5rem)] md:py-12">
        {children}
      </div>
    </MarketingShell>
  );
}
