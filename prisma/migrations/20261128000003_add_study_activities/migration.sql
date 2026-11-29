-- CreateTable
CREATE TABLE "StudyActivity" (
    "id" TEXT NOT NULL,
    "date" TEXT NOT NULL,
    "flashcardsReviewed" INTEGER NOT NULL DEFAULT 0,
    "minutesLogged" INTEGER NOT NULL DEFAULT 0,
    "dayCompleted" BOOLEAN NOT NULL DEFAULT false,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StudyActivity_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "StudyActivity_date_key" ON "StudyActivity"("date");
