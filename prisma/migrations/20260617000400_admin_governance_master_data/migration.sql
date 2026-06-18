-- Fase 1.8: administrative governance for users and delivery neighborhoods.

ALTER TABLE "User" ADD COLUMN "isActive" BOOLEAN NOT NULL DEFAULT true;

ALTER TABLE "Neighborhood" ADD COLUMN "minOrderExtra" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "Neighborhood" ADD COLUMN "estimatedDeliveryMinutes" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "Neighborhood" ADD COLUMN "sortOrder" INTEGER NOT NULL DEFAULT 0;

CREATE INDEX "User_isActive_idx" ON "User"("isActive");
CREATE INDEX "Neighborhood_isActive_idx" ON "Neighborhood"("isActive");
