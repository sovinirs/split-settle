import type { Metadata } from "next";
import { Space_Grotesk } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const defaultUrl = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(defaultUrl),
  title: "Split Settle · Splitwise balances + saved card",
  description:
    "Split Settle connects to Splitwise to show balances and lets you save a card with Stripe for future collection flows.",
};

const spaceGrotesk = Space_Grotesk({
  variable: "--font-sans",
  display: "swap",
  subsets: ["latin"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${spaceGrotesk.className} antialiased`}>
        {children}
        <Toaster
          position="bottom-center"
          toastOptions={{
            className:
              "border-2 border-border bg-background text-foreground shadow-[6px_6px_0_0_hsl(var(--border))] rounded-md",
          }}
        />
      </body>
    </html>
  );
}
