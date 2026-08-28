"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { aiClient } from "@/lib/ai-client";
import { loadSettings, saveSettings, type Settings } from "@/lib/conversations";
import { useModels } from "@/hooks/useModels";
import { useThemeSync } from "@/hooks/useThemeSync";
import styles from "./page.module.css";

export default function SettingsPage() {
  useThemeSync();
  const [settings, setSettings] = useState<Settings>({ theme: "system", enterToSend: true });
  const [connection, setConnection] = useState<"idle" | "checking" | "ok" | "fail">("idle");
  const { models } = useModels();

  useEffect(() => {
    setSettings(loadSettings());
  }, []);

  function update(patch: Partial<Settings>) {
    const next = { ...settings, ...patch };
    setSettings(next);
    saveSettings(next);
  }

  async function testConnection() {
    setConnection("checking");
    const ok = await aiClient.testConnection();
    setConnection(ok ? "ok" : "fail");
  }

  return (
    <div className={styles.page}>
      <div className={styles.column}>
        <Link href="/" className={styles.back}>
          ← Back to chat
        </Link>

        <h1 className={styles.title}>Settings</h1>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>General</h2>

          <div className={styles.row}>
            <div>
              <div className={styles.rowLabel}>Theme</div>
              <div className={styles.rowHint}>Light, dark, or match your system.</div>
            </div>
            <select
              className={styles.select}
              value={settings.theme}
              onChange={(e) => update({ theme: e.target.value as Settings["theme"] })}
            >
              <option value="system">System</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </div>

          <div className={styles.row}>
            <div>
              <div className={styles.rowLabel}>Enter to send</div>
              <div className={styles.rowHint}>
                When off, use Shift+Enter or the send button.
              </div>
            </div>
            <input
              type="checkbox"
              className={styles.toggle}
              checked={settings.enterToSend}
              onChange={(e) => update({ enterToSend: e.target.checked })}
              aria-label="Enter to send"
            />
          </div>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>AI</h2>

          <div className={styles.row}>
            <div>
              <div className={styles.rowLabel}>Default model</div>
              <div className={styles.rowHint}>Used when you start a new chat.</div>
            </div>
            <select
              className={styles.select}
              value={settings.defaultModel ?? ""}
              onChange={(e) => update({ defaultModel: e.target.value })}
            >
              <option value="">Use most recently used</option>
              {models.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.providerLabel} · {m.name}
                </option>
              ))}
            </select>
          </div>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>API</h2>

          <div className={styles.row}>
            <div>
              <div className={styles.rowLabel}>AI Gateway</div>
              <div className={styles.rowHint}>
                Configured via AI_API_BASE_URL on the server. Requests never expose
                credentials to the browser.
              </div>
            </div>
            <button className={styles.testButton} onClick={testConnection}>
              Test connection
            </button>
          </div>

          <div className={styles.statusRow}>
            <span
              className={[
                styles.statusDot,
                connection === "ok" && styles.statusOk,
                connection === "fail" && styles.statusFail,
              ]
                .filter(Boolean)
                .join(" ")}
            />
            <span className={styles.statusText}>
              {connection === "idle" && "Not checked yet"}
              {connection === "checking" && "Checking…"}
              {connection === "ok" && "Connected"}
              {connection === "fail" && "Connection failed"}
            </span>
          </div>
        </section>
      </div>
    </div>
  );
}
