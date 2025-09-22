-- CreateTable
CREATE TABLE "Abschnitt" (
    "id" SERIAL NOT NULL,
    "titel" TEXT NOT NULL,
    "modulId" INTEGER NOT NULL,

    CONSTRAINT "Abschnitt_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Abschnitt" ADD CONSTRAINT "Abschnitt_modulId_fkey" FOREIGN KEY ("modulId") REFERENCES "Module"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
