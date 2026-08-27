"use client";

import { useCallback, useEffect, useState } from "react";
import { aiClient } from "@/lib/ai-client";
import { MODELS_LOAD_ERROR } from "@/lib/errors";
import type { AIModel } from "@/lib/types";

export function useModels() {
  const [models, setModels] = useState<AIModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await aiClient.listModels();
      setModels(list);
      if (list.length === 0) {
        setError("No models are currently available from the gateway.");
      }
    } catch {
      setError(MODELS_LOAD_ERROR);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { models, loading, error, reload: load };
}
