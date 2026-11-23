-- AlterTable
ALTER TABLE "Case" ADD COLUMN     "directorId" TEXT;

-- AddForeignKey
ALTER TABLE "Case" ADD CONSTRAINT "Case_directorId_fkey" FOREIGN KEY ("directorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
