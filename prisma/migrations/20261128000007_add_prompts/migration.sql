-- CreateEnum
CREATE TYPE "PromptCategory" AS ENUM ('CURSO', 'TIRA_DUVIDAS', 'REVISAO', 'CODIGO', 'OUTROS');

-- CreateTable
CREATE TABLE "Prompt" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "content" TEXT NOT NULL,
    "category" "PromptCategory" NOT NULL DEFAULT 'OUTROS',
    "favorite" BOOLEAN NOT NULL DEFAULT false,
    "uses" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Prompt_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Prompt_title_idx" ON "Prompt"("title");
