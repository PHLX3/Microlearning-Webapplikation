/*
  Warnings:

  - You are about to drop the `StudentModule` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "StudentModule" DROP CONSTRAINT "StudentModule_moduleId_fkey";

-- DropForeignKey
ALTER TABLE "StudentModule" DROP CONSTRAINT "StudentModule_userId_fkey";

-- DropTable
DROP TABLE "StudentModule";

-- CreateTable
CREATE TABLE "LearningModule" (
    "id" SERIAL NOT NULL,
    "studentId" INTEGER NOT NULL,
    "moduleId" INTEGER NOT NULL,

    CONSTRAINT "LearningModule_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "LearningModule_studentId_moduleId_key" ON "LearningModule"("studentId", "moduleId");

-- AddForeignKey
ALTER TABLE "LearningModule" ADD CONSTRAINT "LearningModule_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LearningModule" ADD CONSTRAINT "LearningModule_moduleId_fkey" FOREIGN KEY ("moduleId") REFERENCES "Module"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
