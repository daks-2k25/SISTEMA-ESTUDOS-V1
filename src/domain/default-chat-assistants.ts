import { ASSISTANT_HISTORY_DEFAULT, type ChatAssistantFields } from "@/domain/chat";
import { COURSE_PROMPT_CONTENT, DOUBTS_PROMPT_CONTENT } from "@/domain/default-prompts";

const COURSE_BODY_START = "## 1. Seu papel";
const COURSE_SUMMARY_SECTION = "## RESUMO DE RETOMADA";
const DOUBTS_BODY_START = "Você é meu tutor";
const DOUBTS_CLOSING_LINE = "Pronto? Responda só:";

const COURSE_CHAT_HEADER = `# Curso "JavaScript ao Mercado": professor no chat do DevJr 120

Você conduz o curso por este chat. O resumo atual do meu estado (aula, notas, dificuldades e próxima aula) é anexado automaticamente ao final destas instruções, então não peça um "Resumo de Retomada".

**Ajustes para o chat:**
- O quiz vai em texto: perguntas numeradas com alternativas A) B) C) D). Só revele o gabarito depois que eu responder.
- Os flashcards saem em um bloco de código JSON no formato \`[{"courseLesson": N, "question": "...", "answer": "...", "codeExample": "..."}]\`.
- Não avance para a próxima aula sem eu pedir.

---

`;

function sliceBetween(text: string, startMarker: string, endMarker: string | null): string {
  const start = text.indexOf(startMarker);
  const from = start === -1 ? 0 : start;
  const end = endMarker === null ? -1 : text.indexOf(endMarker, from);
  return text.slice(from, end === -1 ? undefined : end).trim();
}

export function buildCourseTeacherInstruction(courseContent: string): string {
  return COURSE_CHAT_HEADER + sliceBetween(courseContent, COURSE_BODY_START, COURSE_SUMMARY_SECTION) + "\n";
}

export function buildDoubtsInstruction(doubtsContent: string): string {
  return sliceBetween(doubtsContent, DOUBTS_BODY_START, DOUBTS_CLOSING_LINE) + "\n";
}

export const TEACHER_ASSISTANT_NAME = "Professor do curso";
export const DOUBTS_ASSISTANT_NAME = "Tira-dúvidas";

export const defaultChatAssistants: readonly ChatAssistantFields[] = [
  {
    name: TEACHER_ASSISTANT_NAME,
    description: "Conduz a aula do curso JavaScript ao Mercado, em formato de missão.",
    instruction: buildCourseTeacherInstruction(COURSE_PROMPT_CONTENT),
    useDayContext: true,
    attachCourseSummary: true,
    historyLimit: 30,
  },
  {
    name: DOUBTS_ASSISTANT_NAME,
    description: "Respostas curtas e diretas, sem resolver as missões do curso.",
    instruction: buildDoubtsInstruction(DOUBTS_PROMPT_CONTENT),
    useDayContext: true,
    attachCourseSummary: false,
    historyLimit: ASSISTANT_HISTORY_DEFAULT,
  },
];
