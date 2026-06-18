import test from "node:test";
import assert from "node:assert/strict";
import { validateCheckout } from "@/lib/checkout/validate-checkout";
import {
  assertMerchantCanManageStore,
  validateAdminStoreInput,
  validateAddonGroupInput,
  validateAddonOptionInput,
  validateProductInput,
  validateStoreSettings,
} from "@/lib/stores/management";
import { imagePlaceholders, normalizeImageUrl, safeImageUrl } from "@/lib/media/media";
import { getStoreOperationalStatus, validateSchedule, validateScheduleIntervals } from "@/lib/stores/schedule";
import { buildAuditLog } from "@/server/services/audit-log-service";
import type { CheckoutProduct, CheckoutStore, DomainUser } from "@/types/domain";

const merchant: DomainUser = { id: "merchant-1", role: "MERCHANT_OWNER", storeIds: ["store-1"] };
const otherMerchant: DomainUser = { id: "merchant-2", role: "MERCHANT_OWNER", storeIds: ["store-2"] };
const customer: DomainUser = { id: "customer-1", role: "CUSTOMER" };
const courier: DomainUser = { id: "courier-1", role: "COURIER", courierId: "courier-1" };

const store: CheckoutStore = {
  id: "store-1",
  cityId: "city-1",
  status: "ACTIVE",
  isOpen: true,
  serviceMode: "DELIVERY_AND_PICKUP",
  deliveryMode: "OWN_DELIVERY",
  minOrderValueCents: 1000,
  deliveryFeeCents: 500,
  acceptsCash: true,
  acceptsPixManual: true,
  acceptsCardOnDelivery: true,
  acceptsOnlinePayment: false,
};

const product: CheckoutProduct = {
  id: "product-1",
  storeId: "store-1",
  name: "Produto",
  priceCents: 1200,
  isAvailable: true,
  ageRestricted: false,
};

test("lojista edita apenas propria loja", () => {
  assert.equal(assertMerchantCanManageStore(merchant, "store-1"), true);
  assert.throws(() => assertMerchantCanManageStore(otherMerchant, "store-1"), /Lojista nao tem acesso/);
  assert.throws(() => assertMerchantCanManageStore(customer, "store-1"), /Lojista nao tem acesso/);
  assert.throws(() => assertMerchantCanManageStore(courier, "store-1"), /Lojista nao tem acesso/);
});

test("admin store valida slug cidade dono active e comissao", () => {
  const input = {
    name: "Loja Real",
    slug: "loja-real",
    cityId: "city-1",
    categoryId: "cat-1",
    ownerId: "owner-1",
    status: "ACTIVE" as const,
    commissionRate: 0.12,
    minOrderValue: 0,
    avgPrepTimeMinutes: 30,
    acceptsPixManual: true,
    acceptsCash: true,
    acceptsCardOnDelivery: false,
    acceptsOnlinePayment: false,
    logoUrl: "https://cdn.example.com/logo.png",
    coverUrl: "https://cdn.example.com/capa.webp",
  };

  assert.equal(validateAdminStoreInput(input), true);
  assert.throws(() => validateAdminStoreInput({ ...input, slug: "Loja Real" }), /Slug/);
  assert.throws(() => validateAdminStoreInput({ ...input, cityId: "" }), /Cidade/);
  assert.throws(() => validateAdminStoreInput({ ...input, ownerId: "", status: "ACTIVE" }), /dono/);
  assert.throws(() => validateAdminStoreInput({ ...input, commissionRate: 1.2 }), /Comissao/);
});

test("configuracao rejeita pedido minimo negativo e pagamento online", () => {
  assert.throws(
    () =>
      validateStoreSettings({
        name: "Loja",
        minOrderValue: -1,
        avgPrepTimeMinutes: 30,
        acceptsPixManual: true,
        acceptsCash: false,
        acceptsCardOnDelivery: false,
        acceptsOnlinePayment: false,
      }),
    /Pedido minimo/,
  );

  assert.throws(
    () =>
      validateStoreSettings({
        name: "Loja",
        minOrderValue: 0,
        avgPrepTimeMinutes: 30,
        acceptsPixManual: true,
        acceptsCash: false,
        acceptsCardOnDelivery: false,
        acceptsOnlinePayment: true,
      }),
    /Pagamento online/,
  );
});

test("loja suspensa, fechada manualmente e fora do horario bloqueiam checkout", () => {
  assert.equal(
    getStoreOperationalStatus({
      status: "SUSPENDED",
      manualOpen: true,
      schedules: [{ weekday: 1, openTime: "00:00", closeTime: "23:59", isClosed: false }],
      now: new Date("2026-06-15T12:00:00"),
    }).canReceiveOrders,
    false,
  );

  assert.equal(
    getStoreOperationalStatus({
      status: "ACTIVE",
      manualOpen: false,
      schedules: [{ weekday: 1, openTime: "00:00", closeTime: "23:59", isClosed: false }],
      now: new Date("2026-06-15T12:00:00"),
    }).canReceiveOrders,
    false,
  );

  assert.equal(
    getStoreOperationalStatus({
      status: "ACTIVE",
      manualOpen: true,
      schedules: [{ weekday: 1, openTime: "08:00", closeTime: "10:00", isClosed: false }],
      now: new Date("2026-06-15T12:00:00"),
    }).canReceiveOrders,
    false,
  );
});

test("horario valida formato e abertura antes do fechamento", () => {
  assert.equal(validateSchedule({ weekday: 1, openTime: "08:00", closeTime: "18:00", isClosed: false }), true);
  assert.throws(() => validateSchedule({ weekday: 1, openTime: "18:00", closeTime: "08:00", isClosed: false }), /antes do fechamento/);
  assert.throws(() => validateSchedule({ weekday: 1, openTime: "8:00", closeTime: "18:00", isClosed: false }), /HH:mm/);
});

test("multiplos horarios validos e sobreposicoes", () => {
  const intervals = [
    { weekday: 1, openTime: "10:00", closeTime: "14:00", isClosed: false },
    { weekday: 1, openTime: "18:00", closeTime: "23:00", isClosed: false },
  ];
  assert.equal(validateScheduleIntervals(intervals), true);
  assert.throws(
    () =>
      validateScheduleIntervals([
        ...intervals,
        { weekday: 1, openTime: "13:30", closeTime: "15:00", isClosed: false },
      ]),
    /sobrepor/,
  );
});

test("loja abre se estiver em qualquer intervalo do dia", () => {
  const schedules = [
    { weekday: 1, openTime: "10:00", closeTime: "14:00", isClosed: false },
    { weekday: 1, openTime: "18:00", closeTime: "23:00", isClosed: false },
  ];
  assert.equal(
    getStoreOperationalStatus({ status: "ACTIVE", manualOpen: true, schedules, now: new Date("2026-06-15T19:00:00") }).canReceiveOrders,
    true,
  );
  assert.equal(
    getStoreOperationalStatus({ status: "ACTIVE", manualOpen: true, schedules, now: new Date("2026-06-15T15:00:00") }).canReceiveOrders,
    false,
  );
});

test("produto valida categoria, preco negativo e promocional invalido", () => {
  assert.throws(
    () => validateProductInput({ name: "Produto", price: -1, promoPrice: null, categoryBelongsToStore: true }),
    /Preco/,
  );
  assert.throws(
    () => validateProductInput({ name: "Produto", price: 1000, promoPrice: 1200, categoryBelongsToStore: true }),
    /promocional/,
  );
  assert.throws(
    () => validateProductInput({ name: "Produto", price: 1000, promoPrice: null, categoryBelongsToStore: false }),
    /Categoria nao pertence/,
  );
});

test("url de imagem segura e aceita e insegura e rejeitada", () => {
  assert.equal(normalizeImageUrl("https://cdn.example.com/produto.webp"), "https://cdn.example.com/produto.webp");
  assert.throws(() => normalizeImageUrl("javascript:alert(1)"), /http ou https/);
  assert.throws(() => normalizeImageUrl("data:image/png;base64,abc"), /http ou https/);
  assert.throws(() => normalizeImageUrl("https://example.com/arquivo.txt"), /jpg, png, webp ou gif/);
});

test("fallback seguro de imagem e aplicado", () => {
  assert.equal(safeImageUrl(null, imagePlaceholders.product), imagePlaceholders.product);
  assert.equal(safeImageUrl("https://example.com/produto.png", imagePlaceholders.product), "https://example.com/produto.png");
  assert.equal(safeImageUrl("ftp://example.com/produto.png", imagePlaceholders.storeCover), imagePlaceholders.storeCover);
});

test("adicionais validam min max required e preco", () => {
  assert.throws(
    () => validateAddonGroupInput({ name: "Molhos", required: true, minSelect: 0, maxSelect: 1 }),
    /obrigatorio/,
  );
  assert.throws(
    () => validateAddonGroupInput({ name: "Molhos", required: false, minSelect: 2, maxSelect: 1 }),
    /Maximo/,
  );
  assert.throws(() => validateAddonOptionInput({ name: "Extra", price: -1 }), /Preco/);
});

test("checkout bloqueia produto indisponivel e metodo desativado", () => {
  const base = {
    cityId: "city-1",
    store,
    orderType: "DELIVERY" as const,
    addressId: "address-1",
    cartItems: [{ productId: "product-1", quantity: 1 }],
    productsById: new Map([["product-1", product]]),
    addonsById: new Map(),
    ageConfirmed: false,
  };

  assert.throws(() => validateCheckout({ ...base, paymentMethod: "PIX_ONLINE" }), /Forma de pagamento/);
  assert.throws(
    () =>
      validateCheckout({
        ...base,
        paymentMethod: "PIX_MANUAL",
        productsById: new Map([["product-1", { ...product, isAvailable: false }]]),
      }),
    /Produto indispon/,
  );
});

test("alteracao de produto e loja prepara AuditLog", () => {
  const productLog = buildAuditLog({
    actorId: "merchant-1",
    action: "PRODUCT_UPDATED",
    entity: "Product",
    entityId: "product-1",
    metadata: { price: 1200 },
  });
  const storeLog = buildAuditLog({
    actorId: "merchant-1",
    action: "STORE_SETTINGS_UPDATED",
    entity: "Store",
    entityId: "store-1",
    metadata: { minOrderValue: 2000 },
  });

  assert.equal(productLog.actorId, "merchant-1");
  assert.equal(productLog.action, "PRODUCT_UPDATED");
  assert.equal(storeLog.entity, "Store");
  assert.deepEqual(storeLog.metadata, { minOrderValue: 2000 });
});
