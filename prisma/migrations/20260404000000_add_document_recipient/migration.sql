-- AlterTable: agregar campos de destinatario al documento
ALTER TABLE "Document" ADD COLUMN "recipientName" TEXT;
ALTER TABLE "Document" ADD COLUMN "recipientRut" TEXT;
ALTER TABLE "Document" ADD COLUMN "recipientDepartment" TEXT;
ALTER TABLE "Document" ADD COLUMN "recipientType" TEXT;
