"use client";

import styles from "./EmptyState.module.css";

type Props = {
  onPick: (prompt: string) => void;
  modelSupportsVision?: boolean;
};

const CHIPS: { label: string; prompt: string; visionOnly?: boolean }[] = [
  { label: "Explain a concept", prompt: "Explain how " },
  { label: "Write code", prompt: "Write a function that " },
  { label: "Analyze a document", prompt: "Help me analyze ", visionOnly: true },
  { label: "Brainstorm ideas", prompt: "Help me brainstorm ideas for " },
  { label: "Summarize text", prompt: "Summarize the following: " },
  { label: "Compare two models", prompt: "" },
];

export function EmptyState({ onPick, modelSupportsVision }: Props) {
  const chips = CHIPS.filter((c) => !c.visionOnly || modelSupportsVision);

  return (
    <div className={styles.wrapper}>
      <h1 className={styles.headline}>What are we working on?</h1>
      <p className={styles.sub}>
        Pick a model above, then start typing. Switch models anytime without losing
        your conversation.
      </p>
      <div className={styles.chips}>
        {chips.map((c) => (
          <button
            key={c.label}
            className={styles.chip}
            onClick={() => onPick(c.prompt)}
            type="button"
          >
            {c.label}
          </button>
        ))}
      </div>
    </div>
  );
}
