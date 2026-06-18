import test from "node:test";
import assert from "node:assert/strict";
import { matchesOrderFilter, normalizeOrderFilters } from "@/lib/orders/filters";

test("normaliza filtros invalidos sem quebrar consulta", () => {
  const filters = normalizeOrderFilters({
    status: "QUALQUER",
    date: "today",
    q: " VDB-10 ",
    cityId: "all",
    storeId: "store-1",
  });

  assert.equal(filters.status, undefined);
  assert.equal(filters.date, "today");
  assert.equal(filters.q, "VDB-10");
  assert.equal(filters.cityId, undefined);
  assert.equal(filters.storeId, "store-1");
});

test("filtra pedido por status data e busca", () => {
  const now = new Date("2026-06-16T12:00:00.000Z");
  const order = {
    publicCode: "VDB-1024",
    customerName: "Cliente Demo",
    status: "SENT_TO_STORE" as const,
    createdAt: new Date("2026-06-16T10:00:00.000Z"),
    cityId: "city-1",
    storeId: "store-1",
  };

  assert.equal(
    matchesOrderFilter(order, { status: "SENT_TO_STORE", date: "today", q: "cliente", cityId: "city-1" }, now),
    true,
  );
  assert.equal(
    matchesOrderFilter(order, { status: "READY", date: "today", q: "", cityId: "city-1" }, now),
    false,
  );
});
