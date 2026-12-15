-- CreateEnum
CREATE TYPE "GeneratedQuizKind" AS ENUM ('EXTRA', 'REFORCO');

-- AlterTable
ALTER TABLE "ChatAssistant" ADD COLUMN     "quizGenerator" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "GeneratedQuiz" (
    "id" TEXT NOT NULL,
    "studyDayId" TEXT NOT NULL,
    "kind" "GeneratedQuizKind" NOT NULL DEFAULT 'EXTRA',
    "topic" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "sourceQuizId" TEXT,
    "bestScore" INTEGER,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GeneratedQuiz_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QuizQuestionResult" (
    "id" TEXT NOT NULL,
    "quizId" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "prompt" TEXT NOT NULL,
    "correct" BOOLEAN NOT NULL,
    "chosenOptionId" TEXT NOT NULL,
    "attempt" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "QuizQuestionResult_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QuizErrorLink" (
    "id" TEXT NOT NULL,
    "cardId" TEXT NOT NULL,
    "quizId" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,

    CONSTRAINT "QuizErrorLink_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "GeneratedQuiz_studyDayId_idx" ON "GeneratedQuiz"("studyDayId");

-- CreateIndex
CREATE INDEX "GeneratedQuiz_sourceQuizId_idx" ON "GeneratedQuiz"("sourceQuizId");

-- CreateIndex
CREATE INDEX "QuizQuestionResult_quizId_idx" ON "QuizQuestionResult"("quizId");

-- CreateIndex
CREATE UNIQUE INDEX "QuizErrorLink_cardId_key" ON "QuizErrorLink"("cardId");

-- CreateIndex
CREATE INDEX "QuizErrorLink_quizId_idx" ON "QuizErrorLink"("quizId");

-- AddForeignKey
ALTER TABLE "GeneratedQuiz" ADD CONSTRAINT "GeneratedQuiz_studyDayId_fkey" FOREIGN KEY ("studyDayId") REFERENCES "StudyDay"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuizQuestionResult" ADD CONSTRAINT "QuizQuestionResult_quizId_fkey" FOREIGN KEY ("quizId") REFERENCES "GeneratedQuiz"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuizErrorLink" ADD CONSTRAINT "QuizErrorLink_cardId_fkey" FOREIGN KEY ("cardId") REFERENCES "KanbanCard"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuizErrorLink" ADD CONSTRAINT "QuizErrorLink_quizId_fkey" FOREIGN KEY ("quizId") REFERENCES "GeneratedQuiz"("id") ON DELETE CASCADE ON UPDATE CASCADE;

