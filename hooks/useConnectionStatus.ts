"use client";

import { useEffect, useRef, useState } from "react";
import { aiClient } from "@/lib/ai-client";

export type ConnectionStatus = "checking" | "online" | "offline";

/**
 * Tracks gateway reachability using the same health check exposed to Settings
 * (aiClient.testConnection). Runs once on mount and does not poll continuously -
 * design.md sec 23 explicitly warns against unnecessary polling.
 */
export function useConnectionStatus() {
  const [status, setStatus] = useState<ConnectionStatus>("checking");
  const ranOnce = useRef(false);

  useEffect(() => {
    if (ranOnce.current) return;
    ranOnce.current = true;
    let cancelled = false;

    aiClient.testConnection().then((ok) => {
      if (!cancelled) setStatus(ok ? "online" : "offline");
    });

    return () => {
      cancelled = true;
    };
  }, []);

  return status;
}
