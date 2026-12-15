"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import { deleteThreadAction, renameThreadAction } from "@/actions/chat-actions";
import { Button } from "@/components/ui/button";
import { ModalDialog } from "@/components/ui/modal-dialog";
import { CHAT_THREAD_TITLE_MAX_LENGTH, REMOVED_ASSISTANT_BADGE, type ChatThread } from "@/domain/chat";
import { cn } from "@/lib/cn";
import { groupThreadsByAssistant } from "@/services/chat-thread-groups";

interface ChatSidebarProps {
  threads: ChatThread[];
  activeThreadId: string | null;
}

type Pending = { kind: "rename" | "delete"; thread: ChatThread } | null;

const ICON_BUTTON =
  "rounded-sm p-2 text-ink-soft hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-accent";

function ThreadRow({ thread, active, onAction }: { thread: ChatThread; active: boolean; onAction: (kind: "rename" | "delete") => void }) {
  return (
    <li className={cn("flex items-center gap-1 rounded-sm", active && "bg-tag")}>
      <Link
        href={"/chat?c=" + thread.id}
        aria-current={active ? "page" : undefined}
        className={cn(
          "min-h-11 min-w-0 flex-1 truncate rounded-sm px-2 py-2.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-accent",
          active ? "text-tag-ink" : "text-ink hover:bg-surface-2",
        )}
      >
        {thread.title}
      </Link>
      <button type="button" className={ICON_BUTTON} aria-label={"Renomear " + thread.title} onClick={() => onAction("rename")}>
        <Pencil aria-hidden className="size-4" />
      </button>
      <button type="button" className={ICON_BUTTON} aria-label={"Excluir " + thread.title} onClick={() => onAction("delete")}>
        <Trash2 aria-hidden className="size-4" />
      </button>
    </li>
  );
}

function ThreadDialogs({ pending, onClose, activeThreadId }: { pending: Pending; onClose: () => void; activeThreadId: string | null }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function rename(title: string) {
    if (!pending) return;
    startTransition(async () => {
      const result = await renameThreadAction({ threadId: pending.thread.id, title });
      if (result.ok) onClose();
      else setError(result.error);
    });
  }

  function remove() {
    if (!pending) return;
    startTransition(async () => {
      const result = await deleteThreadAction({ threadId: pending.thread.id });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      onClose();
      if (pending.thread.id === activeThreadId) router.replace("/chat");
    });
  }

  return (
    <ModalDialog open={pending !== null} title={pending?.kind === "delete" ? "Excluir conversa" : "Renomear conversa"} onClose={onClose}>
      {pending?.kind === "delete" ? (
        <div className="space-y-4">
          <p className="text-sm text-ink-soft">Excluir &quot;{pending.thread.title}&quot; e todas as mensagens? Isso não pode ser desfeito.</p>
          {error ? <p role="alert" className="text-sm font-semibold text-danger">{error}</p> : null}
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="secondary" size="md" onClick={onClose}>Cancelar</Button>
            <Button variant="danger" size="md" icon={Trash2} loading={isPending} onClick={remove}>Excluir</Button>
          </div>
        </div>
      ) : pending ? (
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            rename(String(new FormData(event.currentTarget).get("title") ?? ""));
          }}
        >
          <label className="block space-y-1.5">
            <span className="text-sm font-semibold text-ink">Título</span>
            <input
              name="title"
              required
              maxLength={CHAT_THREAD_TITLE_MAX_LENGTH}
              defaultValue={pending.thread.title}
              className="w-full rounded-md border border-line bg-surface-2 px-3 py-2.5 text-sm text-ink"
            />
          </label>
          {error ? <p role="alert" className="text-sm font-semibold text-danger">{error}</p> : null}
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="secondary" size="md" onClick={onClose}>Cancelar</Button>
            <Button type="submit" size="md" loading={isPending}>Salvar</Button>
          </div>
        </form>
      ) : null}
    </ModalDialog>
  );
}

export function ChatSidebar({ threads, activeThreadId }: ChatSidebarProps) {
  const [pending, setPending] = useState<Pending>(null);
  const groups = groupThreadsByAssistant(threads);

  if (groups.length === 0) return <p className="p-3 text-sm text-ink-soft">Nenhuma conversa salva ainda.</p>;

  return (
    <nav aria-label="Conversas salvas" className="space-y-4 p-2">
      {groups.map((group) => (
        <section key={group.key} aria-label={group.assistantName}>
          <h3 className="flex flex-wrap items-center gap-2 px-2 pb-1 font-mono text-xs font-bold tracking-wider text-ink-soft uppercase">
            {group.assistantName}
            {group.isRemoved ? <span className="rounded-sm border border-line px-1.5 py-0.5 normal-case">{REMOVED_ASSISTANT_BADGE}</span> : null}
          </h3>
          <ul className="space-y-0.5">
            {group.threads.map((thread) => (
              <ThreadRow key={thread.id} thread={thread} active={thread.id === activeThreadId} onAction={(kind) => setPending({ kind, thread })} />
            ))}
          </ul>
        </section>
      ))}
      <ThreadDialogs key={pending?.thread.id + (pending?.kind ?? "")} pending={pending} activeThreadId={activeThreadId} onClose={() => setPending(null)} />
    </nav>
  );
}
