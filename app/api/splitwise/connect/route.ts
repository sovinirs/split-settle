import {
  appOrigin,
  getSplitwiseConsumerKey,
  getSplitwiseConsumerSecret,
  getSplitwiseOAuthAuthorizeUrl,
  splitwiseCallbackUrl,
} from "@/lib/splitwise/config";
import { createRouteClient } from "@/lib/supabase/route";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { randomBytes } from "crypto";

const STATE_COOKIE = "sw_oauth_state";

export async function GET() {
  const supabase = await createRouteClient();
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL;
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.redirect(new URL("/auth/login", baseUrl));
  }

  try {
    getSplitwiseConsumerKey();
    getSplitwiseConsumerSecret();
  } catch {
    return NextResponse.json(
      {
        error:
          "Splitwise is not configured (set SPLITWISE_CONSUMER_KEY and SPLITWISE_CONSUMER_SECRET).",
      },
      { status: 500 },
    );
  }

  const state = randomBytes(24).toString("hex");
  const jar = await cookies();
  jar.set(STATE_COOKIE, state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 600,
    path: "/",
  });

  const redirectUri = splitwiseCallbackUrl();
  const authorize = new URL(getSplitwiseOAuthAuthorizeUrl());
  authorize.searchParams.set("client_id", getSplitwiseConsumerKey());
  authorize.searchParams.set("redirect_uri", redirectUri);
  authorize.searchParams.set("response_type", "code");
  authorize.searchParams.set("state", state);

  return NextResponse.redirect(authorize.toString());
}
