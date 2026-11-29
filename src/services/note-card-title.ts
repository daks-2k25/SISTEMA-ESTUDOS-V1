import { CARD_TITLE_MAX_LENGTH } from "@/domain/kanban";

export interface TextSelection {
  start: number;
  end: number;
}

const LIST_MARKER = /^(?:[-*+]|\d+[.)])\s+/;

function lineAt(text: string, index: number): string {
  const lineStart = index === 0 ? 0 : text.lastIndexOf("\n", index - 1) + 1;
  const lineEnd = text.indexOf("\n", index);
  return text.slice(lineStart, lineEnd === -1 ? text.length : lineEnd);
}

function toTitle(text: string): string {
  return text.trim().replace(LIST_MARKER, "").replace(/\s+/g, " ").slice(0, CARD_TITLE_MAX_LENGTH).trim();
}

export function suggestCardTitle(notes: string, selection: TextSelection): string {
  const selected = notes.slice(selection.start, selection.end);
  if (selected.trim() !== "") return toTitle(selected);
  return toTitle(lineAt(notes, selection.start));
}
