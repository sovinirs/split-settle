"use client";

import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function DisconnectSplitwiseButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function onDisconnect() {
    setLoading(true);
    await fetch("/api/splitwise/disconnect", { method: "POST" });
    router.refresh();
    setLoading(false);
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="rounded-lg"
      disabled={loading}
      onClick={onDisconnect}
    >
      {loading ? "Disconnecting…" : "Disconnect Splitwise"}
    </Button>
  );
}
