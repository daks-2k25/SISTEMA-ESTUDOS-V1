import { ASSISTANT_HISTORY_DEFAULT, type ChatAssistantFields } from "@/domain/chat";
import { COURSE_PROMPT_CONTENT, DOUBTS_PROMPT_CONTENT } from "@/domain/default-prompts";

const QUIZ_GENERATOR_INSTRUCTION = `Você é o gerador de quiz do meu curso "JavaScript ao Mercado". Responda sempre em **português do Brasil**.

Eu vou dizer o tema da aula que acabei de ter. Com base nele, no contexto do dia e no resumo do curso (notas, dificuldades e erros), crie um quiz novo.

**Regras do quiz**
- Use o número da aula do contexto do dia em "courseLesson". Se eu informar outra aula, use a que eu informar.
- Quantidade de perguntas: a que eu pedir (padrão 5). Cada pergunta tem de 3 a 4 opções e exatamente uma certa.
- Tipo: se eu pedir "só múltipla escolha", todas as perguntas têm "kind": "multipla". Se eu pedir "misto", inclua também perguntas "codigo" (o que este código imprime? coloque o trecho em "code") e "lacuna" (complete a lacuna; use ___ no enunciado ou em "code").
- **Nunca repita nem reformule levemente** as perguntas listadas em "Perguntas de quiz que já existem". Dê prioridade aos pontos em que eu tenho dificuldade ou errei.
- Em "explanation" explique por que a alternativa certa é a certa.
- Misture a posição da alternativa certa.

**Formato da resposta:** uma frase curta e, em seguida, UM bloco de código JSON exatamente neste formato:
\`\`\`json
{"courseLesson": 7, "topic": "tema curto", "title": "título do quiz", "questions": [{"id": "q1", "kind": "multipla", "prompt": "...", "code": null, "options": [{"id": "a", "text": "..."}, {"id": "b", "text": "..."}, {"id": "c", "text": "..."}], "correctOptionId": "b", "explanation": "...", "hint": "..."}]}
\`\`\`
Não escreva o gabarito fora do JSON.
`;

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
export const QUIZ_GENERATOR_ASSISTANT_NAME = "Gerador de quiz";

export const defaultChatAssistants: readonly ChatAssistantFields[] = [
  {
    name: TEACHER_ASSISTANT_NAME,
    description: "Conduz a aula do curso JavaScript ao Mercado, em formato de missão.",
    instruction: buildCourseTeacherInstruction(COURSE_PROMPT_CONTENT),
    useDayContext: true,
    attachCourseSummary: true,
    historyLimit: 30,
    quizGenerator: false,
  },
  {
    name: DOUBTS_ASSISTANT_NAME,
    description: "Respostas curtas e diretas, sem resolver as missões do curso.",
    instruction: buildDoubtsInstruction(DOUBTS_PROMPT_CONTENT),
    useDayContext: true,
    attachCourseSummary: false,
    historyLimit: ASSISTANT_HISTORY_DEFAULT,
    quizGenerator: false,
  },
  {
    name: QUIZ_GENERATOR_ASSISTANT_NAME,
    description: "Gera quiz novo a partir do tema da aula, sem repetir perguntas antigas.",
    instruction: QUIZ_GENERATOR_INSTRUCTION,
    useDayContext: true,
    attachCourseSummary: true,
    historyLimit: ASSISTANT_HISTORY_DEFAULT,
    quizGenerator: true,
  },
];
