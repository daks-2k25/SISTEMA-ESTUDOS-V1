-- CreateEnum
CREATE TYPE "IdeaColumn" AS ENUM ('IDEIAS', 'AVALIANDO', 'VOU_FAZER', 'FEITO');

-- CreateEnum
CREATE TYPE "IdeaCategory" AS ENUM ('AUTOMACAO', 'MELHORIA', 'NOVO_RECURSO', 'INTEGRACAO', 'OUTRO');

-- CreateEnum
CREATE TYPE "IdeaPriority" AS ENUM ('BAIXA', 'MEDIA', 'ALTA');

-- CreateTable
CREATE TABLE "IdeaCard" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "detail" TEXT,
    "category" "IdeaCategory" NOT NULL,
    "priority" "IdeaPriority" NOT NULL DEFAULT 'MEDIA',
    "column" "IdeaColumn" NOT NULL DEFAULT 'IDEIAS',
    "position" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "IdeaCard_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "IdeaCard_column_position_idx" ON "IdeaCard"("column", "position");
