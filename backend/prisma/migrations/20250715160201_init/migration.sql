/*
  Warnings:

  - Added the required column `beschreibung` to the `Lerninhalt` table without a default value. This is not possible if the table is not empty.
  - Changed the type of `inhalt` on the `Lerninhalt` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterTable
ALTER TABLE "Lerninhalt" ADD COLUMN     "beschreibung" TEXT NOT NULL,
DROP COLUMN "inhalt",
ADD COLUMN     "inhalt" JSONB NOT NULL;
