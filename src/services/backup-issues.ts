import type { z } from "zod";

const MAX_LISTED_ISSUES = 3;

const FIELD_LABELS: Record<string, string> = {
  version: "versão",
  exportedAt: "data do backup",
  studyDays: "dias de estudo",
  flashcards: "flashcards",
  challenges: "desafios",
  kanbanCards: "cards do Kanban",
  sectionWorks: "trabalhos das seções",
  studyActivities: "atividades",
  errorNotes: "caderno de erros",
  ideaCards: "ideias",
  prompts: "prompts",
  chatAssistants: "assistentes do chat",
  chatThreads: "conversas do chat",
  chatMessages: "mensagens do chat",
  generatedQuizzes: "quizzes gerados",
  quizQuestionResults: "respostas por pergunta",
  quizErrorLinks: "vínculos de erro",
  priority: "prioridade",
  category: "categoria",
  id: "id",
  dayNumber: "número do dia",
  scheduledDate: "data agendada",
  completedAt: "data de conclusão",
  nextReviewAt: "próxima revisão",
  date: "data",
  kind: "tipo do dia",
  column: "coluna",
  labelColor: "cor da etiqueta",
  checklistTasks: "tarefas",
  keyTakeaways: "pontos-chave",
  title: "título",
  question: "pergunta",
  answer: "resposta",
  notes: "notas",
};

const ITEM_LABELS: Record<string, string> = {
  studyDays: "dia",
  flashcards: "flashcard",
  challenges: "desafio",
  kanbanCards: "card do Kanban",
  sectionWorks: "trabalho",
  studyActivities: "atividade",
  errorNotes: "erro",
  ideaCards: "ideia",
  prompts: "prompt",
  chatAssistants: "assistente",
  chatThreads: "conversa",
  chatMessages: "mensagem",
  generatedQuizzes: "quiz gerado",
  quizQuestionResults: "resposta",
  quizErrorLinks: "vínculo",
  checklistTasks: "tarefa",
  keyTakeaways: "ponto-chave",
};

const TYPE_LABELS: Record<string, string> = {
  string: "um texto",
  number: "um número",
  int: "um número inteiro",
  boolean: "verdadeiro ou falso",
  array: "uma lista",
  object: "um objeto",
};

function formatProblem(issue: z.core.$ZodRawIssue): string {
  if (issue.code !== "invalid_format") return "tem um formato inválido.";
  if (issue.format === "datetime") return "tem um formato inválido. Use data e hora no padrão ISO.";
  if (issue.format === "regex") return "tem um formato inválido. Use o padrão AAAA-MM-DD.";
  return "tem um formato inválido.";
}

function typeProblem(issue: z.core.$ZodRawIssue): string {
  if (issue.code !== "invalid_type") return "tem um tipo inválido.";
  if (issue.input === undefined) return "está faltando.";
  const expected = TYPE_LABELS[issue.expected];
  return expected ? "deveria ser " + expected + "." : "tem um tipo inválido.";
}

export function describeBackupProblem(issue: z.core.$ZodRawIssue): string {
  switch (issue.code) {
    case "invalid_type":
      return typeProblem(issue);
    case "invalid_format":
      return formatProblem(issue);
    case "invalid_value":
      return "tem um valor que não é aceito.";
    case "too_small":
      return "está abaixo do mínimo permitido.";
    case "too_big":
      return "está acima do máximo permitido.";
    default:
      return "é inválido.";
  }
}

function locationOf(path: PropertyKey[]): string {
  const parts: string[] = [];
  path.forEach((key, index) => {
    const next = path[index + 1];
    if (typeof key === "string" && typeof next === "number" && ITEM_LABELS[key]) {
      parts.push(ITEM_LABELS[key] + " " + (next + 1));
    }
  });
  return parts.length > 0 ? " (" + parts.join(", ") + ")" : "";
}

function fieldNameOf(path: PropertyKey[]): string {
  const key = [...path].reverse().find((part) => typeof part === "string");
  return typeof key === "string" ? (FIELD_LABELS[key] ?? key) : "arquivo";
}

function describeIssue(issue: z.core.$ZodIssue): string {
  return "O campo '" + fieldNameOf(issue.path) + "'" + locationOf(issue.path) + " " + issue.message;
}

export function summarizeBackupIssues(issues: z.core.$ZodIssue[]): string {
  const listed = issues.slice(0, MAX_LISTED_ISSUES).map(describeIssue);
  const remaining = issues.length - listed.length;
  const suffix = remaining > 0 ? " E mais " + remaining + (remaining === 1 ? " erro." : " erros.") : "";
  return "Formato inválido. " + listed.join(" ") + suffix;
}
