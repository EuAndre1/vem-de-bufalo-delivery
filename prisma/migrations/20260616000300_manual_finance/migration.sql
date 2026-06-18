ALTER TYPE "PaymentStatus" ADD VALUE IF NOT EXISTS 'WAITING_CONFIRMATION';
ALTER TYPE "PaymentStatus" ADD VALUE IF NOT EXISTS 'CANCELED';

CREATE TYPE "PaymentEventType" AS ENUM (
  'RECEIPT_REGISTERED',
  'PAYMENT_CONFIRMED',
  'PAYMENT_ADJUSTED',
  'PAYMENT_CANCELED',
  'PAYOUT_DRAFT_CREATED'
);

CREATE TYPE "PaymentReceiptStatus" AS ENUM (
  'PENDING_REVIEW',
  'APPROVED',
  'REJECTED'
);

ALTER TABLE "Order" ADD COLUMN "paidAt" TIMESTAMP(3);
ALTER TABLE "Order" ADD COLUMN "paymentConfirmedById" TEXT;
ALTER TABLE "Order" ADD COLUMN "platformCommissionAmount" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "Order" ADD COLUMN "merchantNetAmount" INTEGER NOT NULL DEFAULT 0;

CREATE INDEX "Order_paymentStatus_idx" ON "Order"("paymentStatus");

ALTER TABLE "Order"
  ADD CONSTRAINT "Order_paymentConfirmedById_fkey"
  FOREIGN KEY ("paymentConfirmedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE "PaymentEvent" (
  "id" TEXT NOT NULL,
  "orderId" TEXT NOT NULL,
  "actorId" TEXT,
  "type" "PaymentEventType" NOT NULL,
  "fromStatus" "PaymentStatus",
  "toStatus" "PaymentStatus" NOT NULL,
  "paymentMethod" "PaymentMethod" NOT NULL,
  "amount" INTEGER NOT NULL,
  "notes" TEXT,
  "receiptUrl" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "PaymentEvent_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "PaymentEvent_orderId_idx" ON "PaymentEvent"("orderId");
CREATE INDEX "PaymentEvent_actorId_idx" ON "PaymentEvent"("actorId");
CREATE INDEX "PaymentEvent_type_idx" ON "PaymentEvent"("type");
CREATE INDEX "PaymentEvent_createdAt_idx" ON "PaymentEvent"("createdAt");

ALTER TABLE "PaymentEvent"
  ADD CONSTRAINT "PaymentEvent_orderId_fkey"
  FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "PaymentEvent"
  ADD CONSTRAINT "PaymentEvent_actorId_fkey"
  FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE "PaymentReceipt" (
  "id" TEXT NOT NULL,
  "orderId" TEXT NOT NULL,
  "uploadedById" TEXT NOT NULL,
  "fileUrl" TEXT,
  "referenceText" TEXT NOT NULL,
  "amount" INTEGER NOT NULL,
  "status" "PaymentReceiptStatus" NOT NULL DEFAULT 'PENDING_REVIEW',
  "notes" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "reviewedAt" TIMESTAMP(3),
  "reviewedById" TEXT,

  CONSTRAINT "PaymentReceipt_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "PaymentReceipt_orderId_idx" ON "PaymentReceipt"("orderId");
CREATE INDEX "PaymentReceipt_uploadedById_idx" ON "PaymentReceipt"("uploadedById");
CREATE INDEX "PaymentReceipt_status_idx" ON "PaymentReceipt"("status");

ALTER TABLE "PaymentReceipt"
  ADD CONSTRAINT "PaymentReceipt_orderId_fkey"
  FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "PaymentReceipt"
  ADD CONSTRAINT "PaymentReceipt_uploadedById_fkey"
  FOREIGN KEY ("uploadedById") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "PaymentReceipt"
  ADD CONSTRAINT "PaymentReceipt_reviewedById_fkey"
  FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
