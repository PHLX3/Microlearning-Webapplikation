/*
  Warnings:

  - You are about to drop the `Fortschritt` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "Fortschritt" DROP CONSTRAINT "Fortschritt_lerninhaltId_fkey";

-- DropForeignKey
ALTER TABLE "Fortschritt" DROP CONSTRAINT "Fortschritt_userId_fkey";

-- DropTable
DROP TABLE "Fortschritt";

-- CreateTable
CREATE TABLE "Versuch" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "lerninhaltId" INTEGER NOT NULL,
    "blocks" JSONB NOT NULL,
    "abgeschlossen" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Versuch_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Versuch" ADD CONSTRAINT "Versuch_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Versuch" ADD CONSTRAINT "Versuch_lerninhaltId_fkey" FOREIGN KEY ("lerninhaltId") REFERENCES "Lerninhalt"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
