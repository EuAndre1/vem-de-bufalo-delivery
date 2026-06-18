import test from "node:test";
import assert from "node:assert/strict";
import { validateCheckout } from "@/lib/checkout/validate-checkout";
import {
  assertCanChangeAdminCount,
  validateAdminUserInput,
  validateCityInput,
  validateGlobalCategoryInput,
  validateNeighborhoodInput,
  validatePlatformSetting,
  validateUserRole,
  isSensitivePlatformSetting,
} from "@/lib/admin/governance";
import type { CheckoutProduct, CheckoutStore } from "@/types/domain";
import { buildAuditLog } from "@/server/services/audit-log-service";
import { canDeleteDemoOperationalData, parseSeedMode, shouldCreateDemoAccounts } from "@/lib/seed/mode";
import { assertDemoAdminCanBeDeactivated, isLocalDatabaseUrl } from "@/lib/seed/demo-safety";
import { getPublicStoreCategoryName } from "@/lib/stores/category";

test("admin cria usuario com role valido e rejeita role invalido", () => {
  assert.equal(validateAdminUserInput({ name: "Admin", email: "admin@test.local", phone: "+5591999999999", role: "ADMIN" }), true);
  assert.throws(() => validateUserRole("ROOT"), /Papel/);
  assert.throws(() => validateAdminUserInput({ name: "A", email: "x", phone: "1", role: "CUSTOMER" }), /Nome/);
});

test("ultimo admin nao pode ser desativado nem perder papel", () => {
  const base = {
    currentRole: "ADMIN" as const,
    currentIsActive: true,
    activeAdminCount: 1,
    targetUserId: "admin-1",
    actorId: "admin-1",
  };
  assert.throws(() => assertCanChangeAdminCount({ ...base, nextRole: "CUSTOMER", nextIsActive: true }), /ADMIN ativo/);
  assert.throws(() => assertCanChangeAdminCount({ ...base, nextRole: "ADMIN", nextIsActive: false }), /ADMIN ativo/);
  assert.equal(assertCanChangeAdminCount({ ...base, activeAdminCount: 2, nextRole: "CUSTOMER", nextIsActive: true }), true);
});

test("cidade e bairro validam consistencia operacional", () => {
  assert.equal(validateCityInput({ name: "Soure", state: "PA" }), true);
  assert.throws(() => validateCityInput({ name: "", state: "Para" }), /cidade/);
  assert.equal(
    validateNeighborhoodInput({
      cityIsActive: true,
      name: "Centro",
      deliveryBaseFee: 500,
      minOrderExtra: 0,
      estimatedDeliveryMinutes: 10,
      sortOrder: 1,
      isActive: true,
    }),
    true,
  );
  assert.throws(
    () =>
      validateNeighborhoodInput({
        cityIsActive: false,
        name: "Centro",
        deliveryBaseFee: 500,
        minOrderExtra: 0,
        estimatedDeliveryMinutes: 10,
        sortOrder: 1,
        isActive: true,
      }),
    /cidade ativa/,
  );
  assert.throws(
    () =>
      validateNeighborhoodInput({
        cityIsActive: true,
        name: "Centro",
        deliveryBaseFee: -1,
        minOrderExtra: 0,
        estimatedDeliveryMinutes: 10,
        sortOrder: 1,
        isActive: true,
      }),
    /Taxa/,
  );
});

test("categoria global e configuracoes validam duplicidade conceitual e valores", () => {
  assert.equal(validateGlobalCategoryInput({ name: "Lanches", slug: "lanches", sortOrder: 1 }), true);
  assert.throws(() => validateGlobalCategoryInput({ name: "L", slug: "Lanches!", sortOrder: 1 }), /Nome/);
  assert.equal(validatePlatformSetting({ key: "finance.default_commission_percent", value: "10" }), true);
  assert.throws(() => validatePlatformSetting({ key: "finance.default_commission_percent", value: "150" }), /Comissao/);
  assert.throws(() => validatePlatformSetting({ key: "finance.default_service_fee", value: "-1" }), /Taxa/);
  assert.throws(() => validatePlatformSetting({ key: "payment.unreviewed_key", value: "x" }), /nao editavel/);
  assert.throws(() => validatePlatformSetting({ key: "support.email", value: "email-invalido" }), /Email/);
  assert.equal(isSensitivePlatformSetting("payment.platform_pix_key"), true);
  assert.equal(isSensitivePlatformSetting("support.whatsapp"), false);
});

test("seed minimal nao cria nem apaga dados operacionais demo", () => {
  assert.equal(parseSeedMode("minimal"), "minimal");
  assert.equal(shouldCreateDemoAccounts("minimal"), false);
  assert.equal(canDeleteDemoOperationalData("minimal"), false);
  assert.equal(shouldCreateDemoAccounts("dev"), true);
  assert.equal(canDeleteDemoOperationalData("demo"), true);
  assert.throws(() => parseSeedMode("production"), /Seed mode/);
});

test("seed demo e desativacao de admin demo possuem travas de ambiente", () => {
  assert.equal(isLocalDatabaseUrl("postgresql://user:pass@localhost:5432/app"), true);
  assert.equal(isLocalDatabaseUrl("postgresql://user:pass@127.0.0.1:5432/app"), true);
  assert.equal(isLocalDatabaseUrl("postgresql://user:pass@staging.example.com:5432/app"), false);
  assert.throws(
    () =>
      assertDemoAdminCanBeDeactivated({
        users: [{ email: "admin@vemdebufalo.local", role: "ADMIN", isActive: true }],
        activeNonDemoAdminCount: 0,
      }),
    /ADMIN real ativo/,
  );
  assert.equal(
    assertDemoAdminCanBeDeactivated({
      users: [{ email: "admin@vemdebufalo.local", role: "ADMIN", isActive: true }],
      activeNonDemoAdminCount: 1,
    }),
    true,
  );
});

test("categoria global inativa usa fallback publico seguro", () => {
  assert.equal(getPublicStoreCategoryName({ name: "Lanches", isActive: true }), "Lanches");
  assert.equal(getPublicStoreCategoryName({ name: "Bebidas", isActive: false }), "Outros");
  assert.equal(getPublicStoreCategoryName(null), "Outros");
});

test("checkout usa taxa de bairro e bloqueia cidade ou bairro inativo", () => {
  const store: CheckoutStore = {
    id: "store-1",
    cityId: "city-1",
    cityIsActive: true,
    status: "ACTIVE",
    isOpen: true,
    serviceMode: "DELIVERY_AND_PICKUP",
    deliveryMode: "OWN_DELIVERY",
    minOrderValueCents: 1000,
    deliveryFeeCents: 700,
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
  const base = {
    cityId: "city-1",
    store,
    orderType: "DELIVERY" as const,
    addressId: "address-1",
    paymentMethod: "PIX_MANUAL" as const,
    cartItems: [{ productId: "product-1", quantity: 1 }],
    productsById: new Map([["product-1", product]]),
    addonsById: new Map(),
    ageConfirmed: false,
    deliveryNeighborhoodIsActive: true,
  };

  assert.equal(validateCheckout(base).totals.deliveryFeeCents, 700);
  assert.throws(() => validateCheckout({ ...base, deliveryNeighborhoodIsActive: false }), /Bairro/);
  assert.throws(() => validateCheckout({ ...base, store: { ...store, cityIsActive: false } }), /Cidade/);
  assert.equal(validateCheckout({ ...base, orderType: "PICKUP" }).totals.deliveryFeeCents, 0);
});

test("alteracao administrativa prepara audit log", () => {
  const log = buildAuditLog({
    actorId: "admin-1",
    action: "ADMIN_CITY_UPDATED",
    entity: "City",
    entityId: "city-1",
    metadata: { isActive: false },
  });
  assert.equal(log.action, "ADMIN_CITY_UPDATED");
  assert.deepEqual(log.metadata, { isActive: false });
});
