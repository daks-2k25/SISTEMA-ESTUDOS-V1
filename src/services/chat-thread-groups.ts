import type { ChatThread } from "@/domain/chat";

export interface ThreadGroup {
  key: string;
  assistantName: string;
  isRemoved: boolean;
  threads: ChatThread[];
}

export function groupThreadsByAssistant(threads: ChatThread[]): ThreadGroup[] {
  const groups = new Map<string, ThreadGroup>();
  const ordered = [...threads].sort((first, second) => second.updatedAt.getTime() - first.updatedAt.getTime());
  for (const thread of ordered) {
    const key = thread.assistantId ?? "removido:" + thread.assistantName;
    const group = groups.get(key) ?? {
      key,
      assistantName: thread.assistantName,
      isRemoved: thread.assistantId === null,
      threads: [],
    };
    group.threads.push(thread);
    groups.set(key, group);
  }
  return [...groups.values()];
}
