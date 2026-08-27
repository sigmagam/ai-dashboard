"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { Conversation } from "@/lib/types";
import styles from "./Sidebar.module.css";

type Props = {
  conversations: Conversation[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onNewChat: () => void;
  onRename: (id: string, title: string) => void;
  onDelete: (id: string) => void;
  open: boolean;
  onClose: () => void;
};

export function Sidebar({
  conversations,
  activeId,
  onSelect,
  onNewChat,
  onRename,
  onDelete,
  open,
  onClose,
}: Props) {
  const [query, setQuery] = useState("");
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter((c) => c.title.toLowerCase().includes(q));
  }, [conversations, query]);

  return (
    <>
      {open && <div className={styles.scrim} onClick={onClose} />}
      <aside className={[styles.sidebar, open && styles.sidebarOpen].filter(Boolean).join(" ")}>
        <div className={styles.header}>
          <span className={styles.wordmark}>Nexa</span>
        </div>

        <button className={styles.newChat} onClick={onNewChat}>
          <PlusIcon /> New chat
        </button>

        <div className={styles.searchRow}>
          <input
            className={styles.search}
            placeholder="Search chats…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className={styles.list}>
          {filtered.length === 0 && (
            <div className={styles.emptyHint}>
              {conversations.length === 0 ? "No conversations yet." : "No matches."}
            </div>
          )}
          {filtered.map((c) => (
            <div
              key={c.id}
              className={[styles.item, c.id === activeId && styles.itemActive]
                .filter(Boolean)
                .join(" ")}
              onClick={() => onSelect(c.id)}
            >
              {renamingId === c.id ? (
                <input
                  autoFocus
                  className={styles.renameInput}
                  value={draftTitle}
                  onClick={(e) => e.stopPropagation()}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      onRename(c.id, draftTitle.trim() || c.title);
                      setRenamingId(null);
                    }
                    if (e.key === "Escape") setRenamingId(null);
                  }}
                  onBlur={() => setRenamingId(null)}
                />
              ) : (
                <span className={styles.itemTitle}>{c.title}</span>
              )}

              <div className={styles.itemActions}>
                <button
                  className={styles.menuTrigger}
                  onClick={(e) => {
                    e.stopPropagation();
                    setMenuOpenId(menuOpenId === c.id ? null : c.id);
                  }}
                  aria-label="Chat options"
                >
                  •••
                </button>
                {menuOpenId === c.id && (
                  <div className={styles.menu} onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => {
                        setRenamingId(c.id);
                        setDraftTitle(c.title);
                        setMenuOpenId(null);
                      }}
                    >
                      Rename
                    </button>
                    <button
                      className={styles.menuDanger}
                      onClick={() => {
                        onDelete(c.id);
                        setMenuOpenId(null);
                      }}
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className={styles.footer}>
          <Link href="/settings" className={styles.settingsLink}>
            <GearIcon /> Settings
          </Link>
        </div>
      </aside>
    </>
  );
}

function PlusIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
      <path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function GearIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
      <circle cx="7" cy="7" r="2.2" stroke="currentColor" strokeWidth="1.3" />
      <path
        d="M7 1.5v1.3M7 11.2v1.3M12.5 7h-1.3M2.8 7H1.5M10.6 3.4l-.9.9M4.3 9.7l-.9.9M10.6 10.6l-.9-.9M4.3 4.3l-.9-.9"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}
