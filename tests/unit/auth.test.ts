import test from "node:test";
import assert from "node:assert/strict";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { requireAdmin } from "@/lib/permissions/roles";
import { DomainError } from "@/lib/domain-error";
import { validateProductionEnvironment } from "@/lib/env/production";

test("hash e verificação de senha funcionam", async () => {
  const hash = await hashPassword("VemDeBufalo@2026");

  assert.equal(await verifyPassword("VemDeBufalo@2026", hash), true);
  assert.equal(await verifyPassword("senha-errada", hash), false);
});

test("ambiente de producao falha de forma clara sem chaves criticas", () => {
  assert.throws(() => validateProductionEnvironment({}), /Variaveis obrigatorias/);
  assert.throws(
    () =>
      validateProductionEnvironment({
        DATABASE_URL: "postgresql://user:pass@localhost:5432/app",
        NEXTAUTH_SECRET: "replace-with-strong-secret-before-auth",
        NEXTAUTH_URL: "http://localhost:3000",
        APP_URL: "http://localhost:3000",
        NEXT_PUBLIC_APP_URL: "http://localhost:3000",
      }),
    /NEXTAUTH_SECRET/,
  );
  assert.equal(
    validateProductionEnvironment({
      DATABASE_URL: "postgresql://user:pass@db.example.com:5432/app",
      NEXTAUTH_SECRET: "uma-chave-muito-forte-com-mais-de-32-caracteres",
      NEXTAUTH_URL: "https://staging.vemdebufalo.com.br",
      APP_URL: "https://staging.vemdebufalo.com.br",
      NEXT_PUBLIC_APP_URL: "https://staging.vemdebufalo.com.br",
    }),
    true,
  );
});

test("requireAdmin bloqueia papel não admin", () => {
  assert.throws(
    () => requireAdmin({ user: { id: "u1", role: "CUSTOMER" } }),
    DomainError,
  );
});
