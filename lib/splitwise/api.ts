import {
  getSplitwiseApiBase,
  getSplitwiseConsumerKey,
  getSplitwiseConsumerSecret,
  getSplitwiseOAuthTokenUrl,
} from "@/lib/splitwise/config";

export type SplitwiseFriend = {
  id: number;
  first_name: string;
  last_name: string;
  balance: { currency_code: string; amount: string }[];
};

export type SplitwiseCurrentUser = {
  id: number;
  first_name: string;
  last_name: string;
  default_currency: string;
};

async function splitwiseFetch<T>(
  path: string,
  accessToken: string,
): Promise<T> {
  const base = getSplitwiseApiBase();
  const res = await fetch(`${base}/${path}`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/json",
    },
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(
      `Splitwise ${path} failed (${res.status}): ${text.slice(0, 200)}`,
    );
  }

  return res.json() as Promise<T>;
}

export async function exchangeAuthorizationCode(
  code: string,
  redirectUri: string,
): Promise<{ access_token: string; token_type?: string; refresh_token?: string }> {
  const body = new URLSearchParams({
    client_id: getSplitwiseConsumerKey(),
    client_secret: getSplitwiseConsumerSecret(),
    grant_type: "authorization_code",
    code,
    redirect_uri: redirectUri,
  });

  const res = await fetch(getSplitwiseOAuthTokenUrl(), {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json",
    },
    body: body.toString(),
  });

  const data = (await res.json()) as Record<string, unknown>;

  if (!res.ok) {
    const msg =
      typeof data.error === "string"
        ? data.error
        : JSON.stringify(data).slice(0, 300);
    throw new Error(`Splitwise token exchange failed: ${msg}`);
  }

  const access_token = data.access_token;
  if (typeof access_token !== "string") {
    throw new Error("Splitwise token response missing access_token");
  }

  return {
    access_token,
    token_type:
      typeof data.token_type === "string" ? data.token_type : "Bearer",
    refresh_token:
      typeof data.refresh_token === "string" ? data.refresh_token : undefined,
  };
}

export async function fetchSplitwiseCurrentUser(accessToken: string): Promise<{
  user: SplitwiseCurrentUser;
}> {
  return splitwiseFetch("get_current_user", accessToken);
}

export async function fetchSplitwiseFriends(accessToken: string): Promise<{
  friends: SplitwiseFriend[];
}> {
  return splitwiseFetch("get_friends", accessToken);
}
