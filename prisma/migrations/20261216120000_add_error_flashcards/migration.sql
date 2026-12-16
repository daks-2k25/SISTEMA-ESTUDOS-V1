ALTER TABLE "QuizErrorLink" ADD COLUMN "flashcardId" TEXT;
ALTER TABLE "QuizErrorLink" ADD COLUMN "flashcardPassedAt" TIMESTAMP(3);
ALTER TABLE "QuizErrorLink" ADD COLUMN "flashcardDismissed" BOOLEAN NOT NULL DEFAULT false;

CREATE INDEX "QuizErrorLink_flashcardId_idx" ON "QuizErrorLink"("flashcardId");

ALTER TABLE "QuizErrorLink" ADD CONSTRAINT "QuizErrorLink_flashcardId_fkey" FOREIGN KEY ("flashcardId") REFERENCES "Flashcard"("id") ON DELETE SET NULL ON UPDATE CASCADE;
