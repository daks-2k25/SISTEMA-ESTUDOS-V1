-- CreateTable
CREATE TABLE "ErrorNote" (
    "id" TEXT NOT NULL,
    "studyDayId" TEXT,
    "courseLesson" INTEGER,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "codeWrong" TEXT,
    "codeRight" TEXT,
    "timesRepeated" INTEGER NOT NULL DEFAULT 1,
    "flashcardId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ErrorNote_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ErrorNote_flashcardId_key" ON "ErrorNote"("flashcardId");

-- CreateIndex
CREATE INDEX "ErrorNote_category_idx" ON "ErrorNote"("category");

-- CreateIndex
CREATE INDEX "ErrorNote_timesRepeated_idx" ON "ErrorNote"("timesRepeated");

-- AddForeignKey
ALTER TABLE "ErrorNote" ADD CONSTRAINT "ErrorNote_studyDayId_fkey" FOREIGN KEY ("studyDayId") REFERENCES "StudyDay"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ErrorNote" ADD CONSTRAINT "ErrorNote_flashcardId_fkey" FOREIGN KEY ("flashcardId") REFERENCES "Flashcard"("id") ON DELETE SET NULL ON UPDATE CASCADE;

