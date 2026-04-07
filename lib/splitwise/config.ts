const DEFAULT_AUTHORIZE =
  "https://secure.splitwise.com/oauth/authorize";
const DEFAULT_TOKEN = "https://secure.splitwise.com/oauth/token";
const DEFAULT_API = "https://secure.splitwise.com/api/v3.0";

export function getSplitwiseOAuthAuthorizeUrl(): string {
  return process.env.SPLITWISE_OAUTH_AUTHORIZE_URL ?? DEFAULT_AUTHORIZE;
}

export function getSplitwiseOAuthTokenUrl(): string {
  return process.env.SPLITWISE_OAUTH_TOKEN_URL ?? DEFAULT_TOKEN;
}

export function getSplitwiseApiBase(): string {
  return process.env.SPLITWISE_API_BASE_URL ?? DEFAULT_API;
}

export function getSplitwiseConsumerKey(): string {
  const k = process.env.SPLITWISE_CONSUMER_KEY;
  if (!k) throw new Error("SPLITWISE_CONSUMER_KEY is not set");
  return k;
}

export function getSplitwiseConsumerSecret(): string {
  const s = process.env.SPLITWISE_CONSUMER_SECRET;
  if (!s) throw new Error("SPLITWISE_CONSUMER_SECRET is not set");
  return s;
}

/** Public site origin for OAuth redirect_uri (must match Splitwise app settings). */
export function appOrigin(): string {
  const explicit = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "");
  if (explicit) return explicit;
  if (process.env.VERCEL_URL)
    return `https://${process.env.VERCEL_URL.replace(/\/$/, "")}`;
  return "http://localhost:3000";
}

export function splitwiseCallbackUrl(): string {
  return `${appOrigin()}/api/splitwise/callback`;
}
