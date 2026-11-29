-- AlterTable
ALTER TABLE "KanbanCard" ADD COLUMN     "sourceLesson" INTEGER,
ADD COLUMN     "studyDayId" TEXT;

-- CreateIndex
CREATE INDEX "KanbanCard_studyDayId_idx" ON "KanbanCard"("studyDayId");

-- AddForeignKey
ALTER TABLE "KanbanCard" ADD CONSTRAINT "KanbanCard_studyDayId_fkey" FOREIGN KEY ("studyDayId") REFERENCES "StudyDay"("id") ON DELETE SET NULL ON UPDATE CASCADE;
