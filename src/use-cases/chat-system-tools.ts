import { z } from "zod";
import {
  errorProposalDataSchema,
  flashcardProposalDataSchema,
  kanbanProposalDataSchema,
  type ChatProposal,
} from "@/domain/chat-proposal";
import type { ChatToolbox, ChatToolDeclaration } from "@/domain/chat-tools";
import { ERROR_CATEGORY_IDS } from "@/domain/error-note";
import { columnLabelOf } from "@/domain/kanban";
import type { StudyDay } from "@/domain/study-day";
import type { DailyChallengeRepository } from "@/repositories/daily-challenge-repository";
import type { GeneratedQuizRepository } from "@/repositories/generated-quiz-repositories";
import type { IdeaCardRepository } from "@/repositories/idea-card-repository";
import type { KanbanCardRepository } from "@/repositories/kanban-card-repository";
import type { KanbanColumnRepository } from "@/repositories/kanban-column-repository";
import { listKanbanColumns } from "@/use-cases/kanban-columns";
import type { PromptRepository } from "@/repositories/prompt-repository";
import type { SectionWorkRepository } from "@/repositories/section-work-repository";
import { truncateText } from "@/services/chat-instruction";
import { calendarDateKey } from "@/services/dates";
import { getCourseSummary, type CourseSummaryRepositories } from "@/use-cases/get-course-summary";

export interface SystemToolRepositories extends CourseSummaryRepositories {
  kanbanCards: KanbanCardRepository;
  kanbanColumns: KanbanColumnRepository;
  challenges: DailyChallengeRepository;
  generatedQuizzes: GeneratedQuizRepository;
  sectionWorks: SectionWorkRepository;
  ideas: IdeaCardRepository;
  prompts: PromptRepository;
}

export interface SystemToolbox extends ChatToolbox {
  proposals: ChatProposal[];
}

const RESULT_LIMIT = 25;
const DAY_LIST_LIMIT = 150;
const SHORT_TEXT = 400;
const LONG_TEXT = 4_000;
const PROPOSAL_LIMIT = 5;

interface Context {
  repositories: SystemToolRepositories;
  now: Date;
  timeZone: string;
  proposals: ChatProposal[];
  createId: () => string;
}

interface Tool {
  declaration: ChatToolDeclaration;
  run(context: Context, args: unknown): Promise<Record<string, unknown>>;
}

function defineTool<Schema extends z.ZodType>(
  name: string,
  description: string,
  schema: Schema,
  handler: (context: Context, args: z.output<Schema>) => Promise<Record<string, unknown>>,
): Tool {
  return {
    declaration: { name, description, parameters: z.toJSONSchema(schema, { io: "input" }) },
    async run(context, args) {
      const parsed = schema.safeParse(args ?? {});
      if (!parsed.success) return { erro: "Argumentos inválidos: " + z.prettifyError(parsed.error) };
      return handler(context, parsed.data);
    },
  };
}

function normalize(text: string): string {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

function matches(search: string | undefined, fields: (string | null)[]): boolean {
  if (!search) return true;
  const haystack = normalize(fields.filter(Boolean).join(" "));
  return normalize(search).split(/\s+/).every((word) => haystack.includes(word));
}

function short(text: string | null): string | null {
  return text === null ? null : truncateText(text, SHORT_TEXT);
}

function listed<Item>(items: Item[], limit = RESULT_LIMIT) {
  return { total: items.length, mostrando: Math.min(items.length, limit), itens: items.slice(0, limit) };
}

async function dayNumbersById(context: Context): Promise<Map<string, number>> {
  const days = await context.repositories.studyDays.findSummaries();
  return new Map(days.map((day) => [day.id, day.dayNumber]));
}

function describeDay(day: StudyDay, context: Context) {
  return {
    dia: day.dayNumber,
    data: calendarDateKey(day.scheduledDate, context.timeZone),
    aula: day.courseLesson,
    secao: day.sectionTitle,
    modulo: day.moduleTitle,
    topico: day.topicTitle,
    concluido: day.isCompleted,
    notaQuiz: day.quizScore,
  };
}

const searchText = z.string().optional().describe("Palavras para filtrar; todas precisam aparecer");
const dayFilter = z.number().int().positive().optional().describe("Número do dia do plano");

const READ_TOOLS: Tool[] = [
  defineTool(
    "resumo_do_progresso",
    "Visão geral: data de hoje, progresso do curso, sequência de dias, flashcards e erros.",
    z.object({}),
    async (context) => ({
      hoje: calendarDateKey(context.now, context.timeZone),
      resumo: await getCourseSummary(context.repositories, context.now, context.timeZone),
    }),
  ),
  defineTool(
    "buscar_dias",
    "Lista os dias/aulas do plano de 120 dias. Procura no tópico, módulo, seção, resumo da aula, notas do usuário e dificuldades.",
    z.object({ texto: searchText, concluido: z.boolean().optional() }),
    async (context, args) => {
      const days = (await context.repositories.studyDays.findAll())
        .filter((day) => args.concluido === undefined || day.isCompleted === args.concluido)
        .filter((day) =>
          matches(args.texto, [day.topicTitle, day.moduleTitle, day.sectionTitle, day.summaryContent, day.notes, day.difficulties]),
        )
        .sort((first, second) => first.dayNumber - second.dayNumber);
      return listed(days.map((day) => describeDay(day, context)), DAY_LIST_LIMIT);
    },
  ),
  defineTool(
    "ver_dia",
    "Todos os detalhes de um dia do plano: conteúdo, checklist, notas, dificuldades, minutos estudados e perguntas do quiz do dia.",
    z.object({ dia: z.number().int().positive() }),
    async (context, args) => {
      const day = (await context.repositories.studyDays.findAll()).find((item) => item.dayNumber === args.dia);
      if (!day) return { erro: "Dia não encontrado" };
      return {
        ...describeDay(day, context),
        conteudo: truncateText(day.summaryContent, LONG_TEXT),
        pontosChave: day.keyTakeaways,
        checklist: day.checklistTasks.map((task) => ({ tarefa: task.label, feita: task.done })),
        minutosEstudados: day.minutesStudied,
        notasDoUsuario: day.notes === null ? null : truncateText(day.notes, LONG_TEXT),
        dificuldades: day.difficulties,
        quizDoDia: day.quizContent ? truncateText(JSON.stringify(day.quizContent), LONG_TEXT) : null,
      };
    },
  ),
  defineTool(
    "buscar_kanban",
    "Cards do Kanban de estudos, com a coluna de cada um.",
    z.object({ texto: searchText, coluna: z.string().optional() }),
    async (context, args) => {
      const columns = await listKanbanColumns(context.repositories.kanbanColumns);
      const wanted = args.coluna?.toLocaleLowerCase("pt-BR");
      const cards = (await context.repositories.kanbanCards.findAll())
        .filter((card) => !wanted || [card.column, columnLabelOf(card.column, columns)].some((name) => name.toLocaleLowerCase("pt-BR") === wanted))
        .filter((card) => matches(args.texto, [card.title, card.description, card.label]));
      return listed(
        cards.map((card) => ({
          titulo: card.title,
          coluna: columnLabelOf(card.column, columns),
          descricao: short(card.description),
          rotulo: card.label,
          link: card.referenceUrl,
          dia: card.origin?.dayNumber ?? null,
        })),
      );
    },
  ),
  defineTool(
    "buscar_flashcards",
    "Flashcards do usuário. Use pendentes=true para os que já estão na data de revisão.",
    z.object({ texto: searchText, dia: dayFilter, pendentes: z.boolean().optional() }),
    async (context, args) => {
      const days = await dayNumbersById(context);
      const cards = (await context.repositories.flashcards.findAll())
        .filter((card) => args.dia === undefined || days.get(card.studyDayId) === args.dia)
        .filter((card) => !args.pendentes || card.nextReviewAt <= context.now)
        .filter((card) => matches(args.texto, [card.question, card.answer, card.moduleTitle, card.codeExample]));
      return listed(
        cards.map((card) => ({
          pergunta: card.question,
          resposta: short(card.answer),
          dia: days.get(card.studyDayId) ?? null,
          modulo: card.moduleTitle,
          proximaRevisao: calendarDateKey(card.nextReviewAt, context.timeZone),
          revisoes: card.repetitions,
          facilidade: card.easeFactor,
        })),
      );
    },
  ),
  defineTool(
    "buscar_desafios",
    "Desafios de código do plano, com o código escrito pelo usuário e se foi concluído.",
    z.object({ texto: searchText, dia: dayFilter, concluido: z.boolean().optional() }),
    async (context, args) => {
      const days = await dayNumbersById(context);
      const challenges = (await context.repositories.challenges.findAll())
        .filter((challenge) => args.dia === undefined || days.get(challenge.studyDayId) === args.dia)
        .filter((challenge) => args.concluido === undefined || challenge.isCompleted === args.concluido)
        .filter((challenge) => matches(args.texto, [challenge.title, challenge.description, challenge.userCode]));
      return listed(
        challenges.map((challenge) => ({
          titulo: challenge.title,
          dia: days.get(challenge.studyDayId) ?? null,
          enunciado: short(challenge.description),
          concluido: challenge.isCompleted,
          codigoDoUsuario: short(challenge.userCode),
        })),
      );
    },
  ),
  defineTool(
    "buscar_erros",
    "Caderno de erros do usuário, do mais repetido para o menos repetido.",
    z.object({ texto: searchText, categoria: z.enum(ERROR_CATEGORY_IDS).optional() }),
    async (context, args) => {
      const notes = (await context.repositories.errorNotes.findAll())
        .filter((note) => !args.categoria || note.category === args.categoria)
        .filter((note) => matches(args.texto, [note.title, note.description, note.codeWrong, note.codeRight]))
        .sort((first, second) => second.timesRepeated - first.timesRepeated);
      return listed(
        notes.map((note) => ({
          titulo: note.title,
          explicacao: short(note.description),
          categoria: note.category,
          vezes: note.timesRepeated,
          dia: note.dayNumber,
          aula: note.courseLesson,
          codigoErrado: short(note.codeWrong),
          codigoCerto: short(note.codeRight),
        })),
      );
    },
  ),
  defineTool(
    "buscar_quizzes",
    "Quizzes extras e de reforço gerados por IA, com melhor nota, tentativas e perguntas que o usuário errou.",
    z.object({ texto: searchText, dia: dayFilter }),
    async (context, args) => {
      const [days, quizzes, results] = await Promise.all([
        dayNumbersById(context),
        context.repositories.generatedQuizzes.findAll(),
        context.repositories.generatedQuizzes.findAllResults(),
      ]);
      const found = quizzes
        .filter((quiz) => args.dia === undefined || days.get(quiz.studyDayId) === args.dia)
        .filter((quiz) => matches(args.texto, [quiz.title, quiz.topic]));
      return listed(
        found.map((quiz) => ({
          titulo: quiz.title,
          tema: quiz.topic,
          tipo: quiz.kind,
          dia: days.get(quiz.studyDayId) ?? null,
          melhorNota: quiz.bestScore,
          tentativas: quiz.attempts,
          perguntasErradas: results
            .filter((result) => result.quizId === quiz.id && !result.correct)
            .map((result) => ({ tentativa: result.attempt, pergunta: short(result.prompt) })),
        })),
      );
    },
  ),
  defineTool(
    "buscar_trabalhos",
    "Trabalhos de cada seção do curso: entregue ou não, nota e repositório.",
    z.object({}),
    async (context) => {
      const works = await context.repositories.sectionWorks.findAll();
      return listed(
        works.map((work) => ({
          secao: work.sectionNumber,
          titulo: work.title,
          resumo: short(work.summary),
          entregue: work.delivered,
          nota: work.grade,
          repositorio: work.repoUrl,
        })),
      );
    },
  ),
  defineTool(
    "buscar_ideias",
    "Quadro de ideias e automações do usuário.",
    z.object({ texto: searchText }),
    async (context, args) => {
      const ideas = (await context.repositories.ideas.findAll()).filter((idea) => matches(args.texto, [idea.title, idea.detail]));
      return listed(
        ideas.map((idea) => ({
          titulo: idea.title,
          detalhe: short(idea.detail),
          coluna: idea.column,
          categoria: idea.category,
          prioridade: idea.priority,
        })),
      );
    },
  ),
  defineTool(
    "buscar_prompts",
    "Galeria de prompts salvos pelo usuário.",
    z.object({ texto: searchText }),
    async (context, args) => {
      const prompts = (await context.repositories.prompts.findAll()).filter((prompt) =>
        matches(args.texto, [prompt.title, prompt.description, prompt.content]),
      );
      return listed(
        prompts.map((prompt) => ({
          titulo: prompt.title,
          descricao: prompt.description,
          categoria: prompt.category,
          favorito: prompt.favorite,
          conteudo: short(prompt.content),
        })),
      );
    },
  ),
  defineTool(
    "historico_de_estudo",
    "Atividade por data: minutos estudados, flashcards revisados e se concluiu o dia. Da mais recente para a mais antiga.",
    z.object({}),
    async (context) => {
      const activities = (await context.repositories.studyActivities.findAll()).sort((first, second) =>
        second.date.localeCompare(first.date),
      );
      return listed(
        activities.map((activity) => ({
          data: activity.date,
          minutos: activity.minutesLogged,
          flashcardsRevisados: activity.flashcardsReviewed,
          diaConcluido: activity.dayCompleted,
        })),
        60,
      );
    },
  ),
];

function propose(context: Context, proposal: ChatProposal): Record<string, unknown> {
  if (context.proposals.length >= PROPOSAL_LIMIT) return { erro: "Limite de propostas por resposta atingido" };
  context.proposals.push(proposal);
  return { situacao: "Nada foi criado ainda. O usuário verá um botão Confirmar abaixo da sua resposta." };
}

const PROPOSAL_TOOLS: Tool[] = [
  defineTool(
    "propor_card_kanban",
    "Propõe criar um card em 'Para estudar' no Kanban. Só cria depois que o usuário confirmar na tela.",
    kanbanProposalDataSchema,
    async (context, dados) => propose(context, { id: context.createId(), status: "pendente", tipo: "kanban", dados }),
  ),
  defineTool(
    "propor_flashcard",
    "Propõe criar um flashcard. Sem 'dia', vai para o dia atual do plano. Só cria depois que o usuário confirmar na tela.",
    flashcardProposalDataSchema,
    async (context, dados) => propose(context, { id: context.createId(), status: "pendente", tipo: "flashcard", dados }),
  ),
  defineTool(
    "propor_erro",
    "Propõe registrar um erro no caderno de erros. Só registra depois que o usuário confirmar na tela.",
    errorProposalDataSchema,
    async (context, dados) => propose(context, { id: context.createId(), status: "pendente", tipo: "erro", dados }),
  ),
];

const TOOLS = [...READ_TOOLS, ...PROPOSAL_TOOLS];

export function createSystemToolbox(
  repositories: SystemToolRepositories,
  now: Date,
  timeZone: string,
  createId: () => string = () => crypto.randomUUID(),
): SystemToolbox {
  const context: Context = { repositories, now, timeZone, proposals: [], createId };
  return {
    proposals: context.proposals,
    declarations: TOOLS.map((tool) => tool.declaration),
    async execute(name, args) {
      const tool = TOOLS.find((item) => item.declaration.name === name);
      if (!tool) return { erro: "Ferramenta desconhecida: " + name };
      try {
        return await tool.run(context, args);
      } catch {
        return { erro: "Não foi possível consultar o sistema agora" };
      }
    },
  };
}
