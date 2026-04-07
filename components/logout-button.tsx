"use client";

import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import type { ComponentProps } from "react";
import { useRouter } from "next/navigation";

export function LogoutButton({
  className,
  variant = "outline",
}: {
  className?: string;
  variant?: ComponentProps<typeof Button>["variant"];
}) {
  const router = useRouter();

  const logout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
  };

  return (
    <Button variant={variant} className={className} onClick={logout}>
      Log out
    </Button>
  );
}
