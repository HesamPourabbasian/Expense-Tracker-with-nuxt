/*
  Warnings:

  - You are about to drop the `Todo` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "Todo" DROP CONSTRAINT "Todo_userId_fkey";

-- AlterTable
ALTER TABLE "BankAccount" ALTER COLUMN "icon" SET DEFAULT 'lucide:landmark';

-- DropTable
DROP TABLE "Todo";
