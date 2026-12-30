"use client";

import { useEffect, useState, type ReactNode } from "react";

export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  useEffect(() => {
    if (state === "idle") return;
    const timer = setTimeout(() => setState("idle"), 1600);
    return () => clearTimeout(timer);
  }, [state]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("failed");
    }
  }

  return (
    <button type="button" className="copy" onClick={copy}>
      <span aria-live="polite">
        {state === "copied" ? "Copied" : state === "failed" ? "Press ⌘/Ctrl C" : label}
      </span>
    </button>
  );
}

export function Example({
  title,
  description,
  code,
  children,
}: {
  title: string;
  description: string;
  code: string;
  children: ReactNode;
}) {
  return (
    <article className="example-card">
      <header>
        <h3>{title}</h3>
        <p>{description}</p>
      </header>
      <div className="example-stage">{children}</div>
      <div className="code">
        <pre>
          <code>{code}</code>
        </pre>
        <CopyButton text={code} />
      </div>
    </article>
  );
}

export function SectionTitle({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="section-title">
      <h2>{title}</h2>
      <p>{children}</p>
    </div>
  );
}
