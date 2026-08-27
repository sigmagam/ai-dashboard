"use client";

import { useState } from "react";
import styles from "./CodeBlock.module.css";

type Props = {
  language?: string;
  code: string;
  children: React.ReactNode;
};

export function CodeBlock({ language, code, children }: Props) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard API may be unavailable (e.g. insecure context) - fail silently.
    }
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.header}>
        <span className={styles.language}>{language || "text"}</span>
        <button className={styles.copyButton} onClick={handleCopy} type="button">
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className={styles.pre}>{children}</pre>
    </div>
  );
}
