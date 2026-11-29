"use client";

import { useState } from "react";
import { Copy } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CopyableCode({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  async function copyCode() {
    await navigator.clipboard.writeText(code);
    setCopied(true);
  }

  return (
    <div className="space-y-3">
      <pre className="overflow-x-auto rounded-md border border-line bg-code p-4 text-xs text-ink">{code}</pre>
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <Button variant="secondary" size="md" icon={Copy} onClick={copyCode}>
          Copiar exemplo
        </Button>
        {copied ? <span role="status" className="font-semibold text-success">Copiado!</span> : null}
      </div>
    </div>
  );
}
