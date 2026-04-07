import { createRouteClient } from "@/lib/supabase/route";
import { NextResponse } from "next/server";

export async function POST() {
  const supabase = await createRouteClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await supabase.from("splitwise_credentials").delete().eq("user_id", user.id);

  return NextResponse.json({ ok: true });
}
