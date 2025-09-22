-- CreateTable
CREATE TABLE "Lerninhalt" (
    "id" SERIAL NOT NULL,
    "titel" TEXT NOT NULL,
    "typ" TEXT NOT NULL,
    "inhalt" TEXT NOT NULL,
    "abschnittId" INTEGER NOT NULL,

    CONSTRAINT "Lerninhalt_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Lerninhalt" ADD CONSTRAINT "Lerninhalt_abschnittId_fkey" FOREIGN KEY ("abschnittId") REFERENCES "Abschnitt"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
