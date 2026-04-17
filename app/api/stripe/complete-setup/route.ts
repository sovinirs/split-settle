import { persistPaymentMethodFromSetupIntent } from "@/lib/stripe/persist-setup-intent";
import { createRouteClient } from "@/lib/supabase/route";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  let body: { setupIntentId?: string };
  try {
    body = (await request.json()) as { setupIntentId?: string };
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const setupIntentId = body.setupIntentId;
  if (!setupIntentId || typeof setupIntentId !== "string") {
    return NextResponse.json({ error: "setupIntentId is required." }, { status: 400 });
  }

  const supabase = await createRouteClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await persistPaymentMethodFromSetupIntent(
    supabase,
    setupIntentId,
    user.id,
  );

  if (!result.ok) {
    const status =
      result.code === "forbidden" ? 403 : result.code === "not_succeeded" ? 409 : 400;
    return NextResponse.json({ error: result.error, code: result.code }, { status });
  }

  return NextResponse.json({ ok: true });
}
