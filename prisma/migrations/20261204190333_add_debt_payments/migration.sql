-- AlterTable
ALTER TABLE "Debt" ADD COLUMN     "paidAmount" DOUBLE PRECISION NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "DebtPayment" (
    "id" SERIAL NOT NULL,
    "debtId" INTEGER NOT NULL,
    "userId" INTEGER NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "paymentDate" TIMESTAMP(3) NOT NULL,
    "note" TEXT,
    "bankAccountId" INTEGER,
    "isCash" BOOLEAN NOT NULL DEFAULT false,
    "transactionId" INTEGER,
    "cashTransactionId" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DebtPayment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "DebtPayment_transactionId_key" ON "DebtPayment"("transactionId");

-- CreateIndex
CREATE UNIQUE INDEX "DebtPayment_cashTransactionId_key" ON "DebtPayment"("cashTransactionId");

-- CreateIndex
CREATE INDEX "DebtPayment_debtId_idx" ON "DebtPayment"("debtId");

-- CreateIndex
CREATE INDEX "DebtPayment_userId_idx" ON "DebtPayment"("userId");

-- CreateIndex
CREATE INDEX "DebtPayment_bankAccountId_idx" ON "DebtPayment"("bankAccountId");

-- CreateIndex
CREATE INDEX "DebtPayment_transactionId_idx" ON "DebtPayment"("transactionId");

-- CreateIndex
CREATE INDEX "DebtPayment_cashTransactionId_idx" ON "DebtPayment"("cashTransactionId");

-- AddForeignKey
ALTER TABLE "DebtPayment" ADD CONSTRAINT "DebtPayment_debtId_fkey" FOREIGN KEY ("debtId") REFERENCES "Debt"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DebtPayment" ADD CONSTRAINT "DebtPayment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DebtPayment" ADD CONSTRAINT "DebtPayment_bankAccountId_fkey" FOREIGN KEY ("bankAccountId") REFERENCES "BankAccount"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DebtPayment" ADD CONSTRAINT "DebtPayment_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "Transaction"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DebtPayment" ADD CONSTRAINT "DebtPayment_cashTransactionId_fkey" FOREIGN KEY ("cashTransactionId") REFERENCES "CashTransaction"("id") ON DELETE SET NULL ON UPDATE CASCADE;


-- Backfill existing paid debts
UPDATE "Debt"
SET "paidAmount" = "amount"
WHERE "status" = 'paid';

INSERT INTO "DebtPayment" (
  "debtId",
  "userId",
  "amount",
  "paymentDate",
  "note",
  "bankAccountId",
  "isCash",
  "transactionId",
  "cashTransactionId",
  "createdAt"
)
SELECT
  "id",
  "userId",
  "amount",
  COALESCE("paymentDate", "date"),
  "description",
  "bankAccountId",
  "isCash",
  "transactionId",
  "cashTransactionId",
  "updatedAt"
FROM "Debt"
WHERE "status" = 'paid';
