import { exchangeAuthorizationCode, fetchSplitwiseCurrentUser } from "@/lib/splitwise/api";
import { splitwiseCallbackUrl } from "@/lib/splitwise/config";
import { createRouteClient } from "@/lib/supabase/route";
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";

const STATE_COOKIE = "sw_oauth_state";

export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const err = url.searchParams.get("error");
  const base = process.env.NEXT_PUBLIC_APP_URL;

  if (err) {
    return NextResponse.redirect(
      new URL(`/dashboard?splitwise_error=${encodeURIComponent(err)}`, base),
    );
  }

  if (!code || !state) {
    return NextResponse.redirect(
      new URL("/dashboard?splitwise_error=missing_code", base),
    );
  }

  const jar = await cookies();
  const expected = jar.get(STATE_COOKIE)?.value;
  jar.delete(STATE_COOKIE);

  if (!expected || expected !== state) {
    return NextResponse.redirect(
      new URL("/dashboard?splitwise_error=invalid_state", base),
    );
  }

  const supabase = await createRouteClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.redirect(new URL("/auth/login", base));
  }

  const redirectUri = splitwiseCallbackUrl();

  try {
    const tokens = await exchangeAuthorizationCode(code, redirectUri);
    const { error } = await supabase.from("splitwise_credentials").upsert(
      {
        user_id: user.id,
        access_token: tokens.access_token,
        token_type: tokens.token_type ?? "Bearer",
        refresh_token: tokens.refresh_token ?? null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" },
    );

    if (error) {
      return NextResponse.redirect(
        new URL(
          `/dashboard?splitwise_error=${encodeURIComponent(error.message)}`,
          base,
        ),
      );
    }

    try {
      const { user: swUser } = await fetchSplitwiseCurrentUser(tokens.access_token);
      await supabase.from("profiles").upsert(
        {
          id: user.id,
          email: user.email ?? null,
          splitwise_user_id: String(swUser.id),
        },
        { onConflict: "id" },
      );
    } catch {
      // Non-fatal: settlement routing can backfill from dashboard later.
    }
  } catch (e) {
    const msg = e instanceof Error ? e.message : "token_failed";
    return NextResponse.redirect(
      new URL(`/dashboard?splitwise_error=${encodeURIComponent(msg)}`, base),
    );
  }

  return NextResponse.redirect(new URL("/dashboard?splitwise=connected", base));
}
