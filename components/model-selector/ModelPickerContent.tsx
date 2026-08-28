"use client";

import { useMemo, useState } from "react";
import { groupByProvider, humanizeContextLength } from "@/lib/models";
import type { AIModel } from "@/lib/types";
import styles from "./ModelPickerContent.module.css";

type Props = {
  models: AIModel[];
  selectedModelId: string | null;
  onSelect: (modelId: string) => void;
  loading?: boolean;
  error?: string | null;
  autoFocusSearch?: boolean;
  onRetryLoad?: () => void;
};

const CAPABILITY_GLYPHS: { key: keyof AIModel["capabilities"]; label: string; glyph: string }[] = [
  { key: "vision", label: "Vision", glyph: "◎" },
  { key: "search", label: "Search", glyph: "⌕" },
  { key: "tools", label: "Tools", glyph: "⚙" },
  { key: "reasoning", label: "Reasoning", glyph: "∴" },
];

/**
 * Search + provider filter + grouped model list. Shared by the desktop popover
 * (ModelSelector) and the mobile bottom sheet (ModelSheet) so behavior never drifts
 * between the two presentations.
 */
export function ModelPickerContent({
  models,
  selectedModelId,
  onSelect,
  loading,
  error,
  autoFocusSearch = true,
  onRetryLoad,
}: Props) {
  const [query, setQuery] = useState("");
  const [providerFilter, setProviderFilter] = useState<string | null>(null);

  const providers = useMemo(() => {
    const map = groupByProvider(models);
    return Array.from(map.entries()).map(([key, list]) => ({
      key,
      label: list[0]?.providerLabel ?? key,
    }));
  }, [models]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return models.filter((m) => {
      if (providerFilter && m.provider !== providerFilter) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.providerLabel.toLowerCase().includes(q) ||
        m.id.toLowerCase().includes(q)
      );
    });
  }, [models, query, providerFilter]);

  const grouped = useMemo(() => groupByProvider(filtered), [filtered]);

  return (
    <>
      <div className={styles.searchRow}>
        <input
          autoFocus={autoFocusSearch}
          className={styles.searchInput}
          placeholder="Search models or providers…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {providers.length > 0 && (
        <div className={styles.providerRow}>
          <button
            className={[styles.providerChip, providerFilter === null && styles.providerChipActive]
              .filter(Boolean)
              .join(" ")}
            onClick={() => setProviderFilter(null)}
            type="button"
          >
            All
          </button>
          {providers.map((p) => (
            <button
              key={p.key}
              className={[
                styles.providerChip,
                providerFilter === p.key && styles.providerChipActive,
              ]
                .filter(Boolean)
                .join(" ")}
              onClick={() => setProviderFilter(p.key)}
              type="button"
            >
              {p.label}
            </button>
          ))}
        </div>
      )}

      <div className={styles.list} role="listbox">
        {loading && (
          <div className={styles.loadingRow}>
            <span className={styles.loadingDots} aria-hidden>
              <span />
              <span />
              <span />
            </span>
            Loading models…
          </div>
        )}
        {!loading && error && (
          <div className={styles.errorState}>
            <div className={styles.errorStateText}>{error}</div>
            {onRetryLoad && (
              <button type="button" className={styles.retryButton} onClick={onRetryLoad}>
                Retry
              </button>
            )}
          </div>
        )}
        {!loading && !error && filtered.length === 0 && (
          <div className={styles.stateText}>No models match your search.</div>
        )}
        {!loading &&
          !error &&
          Array.from(grouped.entries()).map(([providerKey, list]) => (
            <div key={providerKey} className={styles.group}>
              <div className={styles.groupLabel}>{list[0]?.providerLabel}</div>
              {list.map((model) => (
                <button
                  key={model.id}
                  role="option"
                  type="button"
                  aria-selected={model.id === selectedModelId}
                  className={[
                    styles.row,
                    model.id === selectedModelId && styles.rowSelected,
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  onClick={() => onSelect(model.id)}
                >
                  <span className={styles.monogramSm}>{model.monogram}</span>
                  <span className={styles.rowText}>
                    <span className={styles.rowName}>{model.name}</span>
                    <span className={styles.rowProvider}>
                      {model.providerLabel}
                      {humanizeContextLength(model.contextLength)
                        ? ` · ${humanizeContextLength(model.contextLength)}`
                        : ""}
                    </span>
                  </span>
                  <span className={styles.capabilities}>
                    {CAPABILITY_GLYPHS.filter((c) => model.capabilities[c.key]).map(
                      (c) => (
                        <span key={c.key} title={c.label} aria-label={c.label}>
                          {c.glyph}
                        </span>
                      )
                    )}
                  </span>
                </button>
              ))}
            </div>
          ))}
      </div>
    </>
  );
}
