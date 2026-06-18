-- Fase 1.7: media assets and multiple schedule intervals per weekday.

CREATE TYPE "MediaAssetType" AS ENUM ('STORE_LOGO', 'STORE_COVER', 'PRODUCT_IMAGE');

CREATE TABLE "MediaAsset" (
    "id" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    "storeId" TEXT,
    "productId" TEXT,
    "type" "MediaAssetType" NOT NULL,
    "url" TEXT NOT NULL,
    "filename" TEXT,
    "mimeType" TEXT,
    "size" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MediaAsset_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "MediaAsset" ADD CONSTRAINT "MediaAsset_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "MediaAsset" ADD CONSTRAINT "MediaAsset_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "Store"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "MediaAsset" ADD CONSTRAINT "MediaAsset_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE INDEX "MediaAsset_actorId_idx" ON "MediaAsset"("actorId");
CREATE INDEX "MediaAsset_storeId_idx" ON "MediaAsset"("storeId");
CREATE INDEX "MediaAsset_productId_idx" ON "MediaAsset"("productId");
CREATE INDEX "MediaAsset_type_idx" ON "MediaAsset"("type");

ALTER TABLE "StoreSchedule" DROP CONSTRAINT IF EXISTS "StoreSchedule_storeId_weekday_key";
CREATE INDEX IF NOT EXISTS "StoreSchedule_storeId_weekday_idx" ON "StoreSchedule"("storeId", "weekday");
