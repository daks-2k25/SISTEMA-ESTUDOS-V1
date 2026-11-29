import "../prisma/env-setup";
import { prisma } from "@/lib/prisma";
import { PrismaPromptRepository } from "@/repositories/prisma-prompt-repository";
import { restoreDefaultPrompts } from "@/use-cases/prompts";

async function main(): Promise<void> {
  const added = await restoreDefaultPrompts(new PrismaPromptRepository(prisma));
  console.log(added.length === 0 ? "Os prompts padrão já estavam na galeria." : "Prompts adicionados: " + added.join(", "));
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
