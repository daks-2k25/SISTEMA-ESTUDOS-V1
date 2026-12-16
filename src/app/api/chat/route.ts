import { chatRequestSchema } from "@/actions/chat-schemas";
import { CHAT_GENERIC_ERROR_MESSAGE } from "@/domain/chat";
import { APP_TIME_ZONE } from "@/lib/app-config";
import { createChatProvider } from "@/lib/chat-provider";
import { rejectUnlessLoggedIn } from "@/lib/http";
import {
  chatAssistantRepository,
  chatThreadRepository,
  chatUsageRepository,
  dailyChallengeRepository,
  errorNoteRepository,
  flashcardRepository,
  generatedQuizRepository,
  ideaCardRepository,
  kanbanCardRepository,
  kanbanColumnRepository,
  promptRepository,
  sectionWorkRepository,
  studyActivityRepository,
  studyDayRepository,
} from "@/lib/repositories";
import { createSystemToolbox } from "@/use-cases/chat-system-tools";
import { sendChatMessage } from "@/use-cases/send-chat-message";

export const maxDuration = 60;

const THREAD_HEADER = "X-Thread-Id";

function jsonError(status: number, error: string): Response {
  return Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });
}

async function readBody(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

export async function POST(request: Request): Promise<Response> {
  const rejection = await rejectUnlessLoggedIn();
  if (rejection) return rejection;

  const parsed = chatRequestSchema.safeParse(await readBody(request));
  if (!parsed.success) return jsonError(400, parsed.error.issues[0]?.message ?? CHAT_GENERIC_ERROR_MESSAGE);

  const result = await sendChatMessage(
    {
      assistants: chatAssistantRepository,
      threads: chatThreadRepository,
      usage: chatUsageRepository,
      provider: createChatProvider(),
      generatedQuizzes: generatedQuizRepository,
      studyDays: studyDayRepository,
      flashcards: flashcardRepository,
      studyActivities: studyActivityRepository,
      errorNotes: errorNoteRepository,
      createSystemToolbox: () =>
        createSystemToolbox(
          {
            studyDays: studyDayRepository,
            flashcards: flashcardRepository,
            studyActivities: studyActivityRepository,
            errorNotes: errorNoteRepository,
            kanbanCards: kanbanCardRepository,
            kanbanColumns: kanbanColumnRepository,
            challenges: dailyChallengeRepository,
            generatedQuizzes: generatedQuizRepository,
            sectionWorks: sectionWorkRepository,
            ideas: ideaCardRepository,
            prompts: promptRepository,
          },
          new Date(),
          APP_TIME_ZONE,
        ),
    },
    parsed.data,
    request.signal,
    new Date(),
    APP_TIME_ZONE,
  );
  if (!result.ok) return jsonError(result.status, result.error);

  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async pull(controller) {
      const step = await result.stream.next();
      if (step.done) controller.close();
      else controller.enqueue(encoder.encode(step.value));
    },
    async cancel() {
      await result.stream.return();
    },
  });

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Accel-Buffering": "no",
      [THREAD_HEADER]: result.threadId,
    },
  });
}
