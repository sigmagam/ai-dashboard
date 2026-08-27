"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import { CodeBlock } from "./CodeBlock";
import styles from "./MarkdownRenderer.module.css";

type Props = {
  content: string;
};

/**
 * Renders assistant markdown. Deliberately does NOT enable rehype-raw, so any
 * raw HTML in model output is escaped rather than injected - this is the XSS
 * mitigation required by skill.md §3.
 */
export function MarkdownRenderer({ content }: Props) {
  return (
    <div className={styles.prose}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight]}
        components={{
          code(props) {
            const { className, children, ...rest } = props as {
              className?: string;
              children?: React.ReactNode;
              inline?: boolean;
            };
            const isInline = (props as { inline?: boolean }).inline;
            const match = /language-(\w+)/.exec(className || "");

            if (isInline) {
              return (
                <code className={styles.inlineCode} {...rest}>
                  {children}
                </code>
              );
            }

            const codeString = String(children).replace(/\n$/, "");

            return (
              <CodeBlock language={match?.[1]} code={codeString}>
                <code className={className}>{children}</code>
              </CodeBlock>
            );
          },
          a(props) {
            return <a {...props} target="_blank" rel="noopener noreferrer" />;
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
