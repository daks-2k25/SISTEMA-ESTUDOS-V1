-- CreateTable
CREATE TABLE "SectionWork" (
    "id" TEXT NOT NULL,
    "sectionNumber" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "repoUrl" TEXT,
    "delivered" BOOLEAN NOT NULL DEFAULT false,
    "grade" INTEGER,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SectionWork_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SectionWork_sectionNumber_key" ON "SectionWork"("sectionNumber");
