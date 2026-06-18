ALTER TABLE "Delivery" ADD COLUMN "assignedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE "Delivery" ADD COLUMN "notes" TEXT;

CREATE TABLE "DeliveryStatusEvent" (
  "id" TEXT NOT NULL,
  "deliveryId" TEXT NOT NULL,
  "status" "DeliveryStatus" NOT NULL,
  "actorId" TEXT,
  "reason" TEXT,
  "metadata" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "DeliveryStatusEvent_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "DeliveryStatusEvent_deliveryId_idx" ON "DeliveryStatusEvent"("deliveryId");
CREATE INDEX "DeliveryStatusEvent_actorId_idx" ON "DeliveryStatusEvent"("actorId");

ALTER TABLE "DeliveryStatusEvent"
  ADD CONSTRAINT "DeliveryStatusEvent_deliveryId_fkey"
  FOREIGN KEY ("deliveryId") REFERENCES "Delivery"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "DeliveryStatusEvent"
  ADD CONSTRAINT "DeliveryStatusEvent_actorId_fkey"
  FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
