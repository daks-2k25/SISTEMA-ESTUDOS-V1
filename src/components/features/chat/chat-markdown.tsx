"use client";

import { isValidElement, useState, type ComponentPropsWithoutRef, type ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import { Check, Copy } from "lucide-react";
import "highlight.js/styles/github-dark.css";
import { copyToClipboard } from "@/lib/clipboard";

function nodeText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(nodeText).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) return nodeText(node.props.children);
  return "";
}

function CodeBlock({ children, className }: ComponentPropsWithoutRef<"pre">) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    if (await copyToClipboard(nodeText(children))) setCopied(true);
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? "Código copiado" : "Copiar código"}
        className="absolute top-2 right-2 inline-flex min-h-8 items-center gap-1 rounded-sm border border-line bg-surface px-2 text-xs font-semibold text-ink hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-accent"
      >
        {copied ? <Check aria-hidden className="size-3.5" /> : <Copy aria-hidden className="size-3.5" />}
        {copied ? "Copiado" : "Copiar"}
      </button>
      <pre tabIndex={0} className={className}>
        {children}
      </pre>
    </div>
  );
}

export function ChatMarkdown({ content }: { content: string }) {
  return (
    <div className="markdown">
      <ReactMarkdown
        components={{ pre: CodeBlock }}
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[[rehypeHighlight, { detect: false, ignoreMissing: true }]]}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
