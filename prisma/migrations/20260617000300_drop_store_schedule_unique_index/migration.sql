-- Fase 1.7: remove the legacy unique index that blocked multiple intervals per weekday.

DROP INDEX IF EXISTS "StoreSchedule_storeId_weekday_key";
