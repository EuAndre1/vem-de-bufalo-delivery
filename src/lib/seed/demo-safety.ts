import type { UserRole } from "@prisma/client";
import { DomainError } from "@/lib/domain-error";

export const demoUserEmails = [
  "admin@vemdebufalo.local",
  "cliente@vemdebufalo.local",
  "lojista@vemdebufalo.local",
  "outrolojista@vemdebufalo.local",
  "entregador@vemdebufalo.local",
  "outroentregador@vemdebufalo.local",
] as const;

export function isLocalDatabaseUrl(databaseUrl: string | undefined) {
  if (!databaseUrl) return false;

  try {
    const url = new URL(databaseUrl);
    return ["localhost", "127.0.0.1", "::1"].includes(url.hostname);
  } catch {
    return false;
  }
}

export function assertDemoSeedAllowed(databaseUrl: string | undefined) {
  if (!isLocalDatabaseUrl(databaseUrl) && process.env.ALLOW_DEMO_SEED !== "I_UNDERSTAND_DEMO_DATA_WILL_BE_WRITTEN") {
    throw new DomainError(
      "VALIDATION_ERROR",
      "Seed demo bloqueado fora de banco local. Use db:seed:minimal ou defina a confirmacao explicita documentada.",
    );
  }
}

export function assertDemoAdminCanBeDeactivated(input: {
  users: Array<{ email: string | null; role: UserRole; isActive: boolean }>;
  activeNonDemoAdminCount: number;
}) {
  const includesActiveDemoAdmin = input.users.some(
    (user) =>
      user.isActive &&
      user.role === "ADMIN" &&
      user.email !== null &&
      demoUserEmails.includes(user.email as (typeof demoUserEmails)[number]),
  );

  if (includesActiveDemoAdmin && input.activeNonDemoAdminCount < 1) {
    throw new DomainError(
      "VALIDATION_ERROR",
      "Desativacao abortada: crie e valide ao menos um ADMIN real ativo antes de desativar o admin demo.",
    );
  }

  return true;
}
