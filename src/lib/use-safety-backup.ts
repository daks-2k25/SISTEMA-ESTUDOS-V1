"use client";

import { useRef, useState } from "react";

export type SafetyBackup =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "ready"; url: string; fileName: string }
  | { status: "error"; message: string };

const BACKUP_URL = "/api/backup";
const FALLBACK_FILE_NAME = "devjr120-backup-antes-de-restaurar.json";

function fileNameFrom(response: Response): string {
  const header = response.headers.get("Content-Disposition") ?? "";
  return /filename="([^"]+)"/.exec(header)?.[1] ?? FALLBACK_FILE_NAME;
}

export function useSafetyBackup() {
  const [backup, setBackup] = useState<SafetyBackup>({ status: "idle" });
  const urlRef = useRef<string | null>(null);

  function release() {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = null;
    setBackup({ status: "idle" });
  }

  async function generate() {
    release();
    setBackup({ status: "loading" });
    try {
      const response = await fetch(BACKUP_URL, { cache: "no-store" });
      if (!response.ok) throw new Error(String(response.status));
      const url = URL.createObjectURL(await response.blob());
      urlRef.current = url;
      setBackup({ status: "ready", url, fileName: fileNameFrom(response) });
    } catch {
      setBackup({ status: "error", message: "Não foi possível gerar o backup do estado atual. Tente de novo." });
    }
  }

  return { backup, generate, release };
}
