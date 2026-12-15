import "../prisma/env-setup";
import { prisma } from "@/lib/prisma";
import { PrismaChatAssistantRepository } from "@/repositories/prisma-chat-assistant-repository";
import { restoreDefaultChatAssistants } from "@/use-cases/chat-assistants";

async function main(): Promise<void> {
  const added = await restoreDefaultChatAssistants(new PrismaChatAssistantRepository(prisma));
  console.log(added.length === 0 ? "Os assistentes padrão já existiam." : "Assistentes adicionados: " + added.join(", "));
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
