"use client";

import { useMemo, useRef, useState } from "react";
import { Popover } from "@/components/ui/Popover";
import { groupByProvider, humanizeContextLength } from "@/lib/models";
import type { AIModel } from "@/lib/types";
import styles from "./ModelSelector.module.css";

type Props = {
  models: AIModel[];
  selectedModelId: string | null;
  onSelect: (modelId: string) => void;
  loading?: boolean;
  error?: string | null;
};

const CAPABILITY_GLYPHS: { key: keyof AIModel["capabilities"]; label: string; glyph: string }[] = [
  { key: "vision", label: "Vision", glyph: "◎" },
  { key: "search", label: "Search", glyph: "⌕" },
  { key: "tools", label: "Tools", glyph: "⚙" },
  { key: "reasoning", label: "Reasoning", glyph: "∴" },
];

export function ModelSelector({ models, selectedModelId, onSelect, loading, error }: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [providerFilter, setProviderFilter] = useState<string | null>(null);
  const anchorRef = useRef<HTMLButtonElement>(null);

  const selected = useMemo(
    () => models.find((m) => m.id === selectedModelId) ?? null,
    [models, selectedModelId]
  );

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
    <div className={styles.wrapper}>
      <button
        ref={anchorRef}
        className={styles.trigger}
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        {selected ? (
          <>
            <span className={styles.monogram}>{selected.monogram}</span>
            <span className={styles.triggerName}>{selected.name}</span>
          </>
        ) : (
          <span className={styles.triggerName}>
            {loading ? "Loading models…" : "Select a model"}
          </span>
        )}
        <span className={styles.chevron} aria-hidden>
          ⌄
        </span>
      </button>

      <Popover open={open} onClose={() => setOpen(false)} anchorRef={anchorRef}>
        <div className={styles.searchRow}>
          <input
            autoFocus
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
              >
                {p.label}
              </button>
            ))}
          </div>
        )}

        <div className={styles.list} role="listbox">
          {error && <div className={styles.stateText}>{error}</div>}
          {!error && filtered.length === 0 && (
            <div className={styles.stateText}>No models match your search.</div>
          )}
          {!error &&
            Array.from(grouped.entries()).map(([providerKey, list]) => (
              <div key={providerKey} className={styles.group}>
                <div className={styles.groupLabel}>{list[0]?.providerLabel}</div>
                {list.map((model) => (
                  <button
                    key={model.id}
                    role="option"
                    aria-selected={model.id === selectedModelId}
                    className={[
                      styles.row,
                      model.id === selectedModelId && styles.rowSelected,
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    onClick={() => {
                      onSelect(model.id);
                      setOpen(false);
                    }}
                  >
                    <span className={styles.monogramSm}>{model.monogram}</span>
                    <span className={styles.rowName}>{model.name}</span>
                    <span className={styles.rowMeta}>
                      {humanizeContextLength(model.contextLength)}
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
      </Popover>
    </div>
  );
}
