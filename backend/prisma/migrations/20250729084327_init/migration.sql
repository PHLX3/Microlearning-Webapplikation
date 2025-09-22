-- CreateTable
CREATE TABLE "Fortschritt" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "lerninhaltId" INTEGER NOT NULL,
    "blocks" JSONB NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Fortschritt_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Fortschritt_userId_lerninhaltId_key" ON "Fortschritt"("userId", "lerninhaltId");

-- AddForeignKey
ALTER TABLE "Fortschritt" ADD CONSTRAINT "Fortschritt_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Fortschritt" ADD CONSTRAINT "Fortschritt_lerninhaltId_fkey" FOREIGN KEY ("lerninhaltId") REFERENCES "Lerninhalt"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
