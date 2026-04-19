/**
 * Canonical app origin for Stripe Connect redirects and account links.
 * Prefer APP_URL (server); do not rely on VERCEL_URL for Connect URLs.
 */
export function stripeAppBaseUrl(): string {
  const appUrl = process.env.APP_URL?.replace(/\/$/, "");
  if (appUrl) return appUrl;
  const publicUrl = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "");
  if (publicUrl) return publicUrl;
  return "http://localhost:3000";
}
