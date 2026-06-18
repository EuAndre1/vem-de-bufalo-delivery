import { DomainError } from "@/lib/domain-error";

const requiredProductionEnv = ["DATABASE_URL", "NEXTAUTH_SECRET", "NEXTAUTH_URL", "APP_URL", "NEXT_PUBLIC_APP_URL"] as const;

export function validateProductionEnvironment(env: Record<string, string | undefined>) {
  const missing = requiredProductionEnv.filter((key) => !env[key]?.trim());

  if (missing.length > 0) {
    throw new DomainError("VALIDATION_ERROR", `Variaveis obrigatorias ausentes: ${missing.join(", ")}.`);
  }

  const weakSecrets = new Set(["replace-with-strong-secret-before-auth", "change-me", "secret", "dev-secret"]);
  const secret = env.NEXTAUTH_SECRET?.trim() ?? "";

  if (secret.length < 32 || weakSecrets.has(secret)) {
    throw new DomainError("VALIDATION_ERROR", "NEXTAUTH_SECRET precisa ser forte e exclusivo do ambiente.");
  }

  for (const key of ["NEXTAUTH_URL", "APP_URL", "NEXT_PUBLIC_APP_URL"] as const) {
    const value = env[key] ?? "";
    if (!/^https:\/\//.test(value)) {
      throw new DomainError("VALIDATION_ERROR", `${key} deve usar HTTPS em staging/producao.`);
    }
  }

  if (/localhost|127\.0\.0\.1/.test(env.DATABASE_URL ?? "")) {
    throw new DomainError("VALIDATION_ERROR", "DATABASE_URL de staging/producao nao pode apontar para localhost.");
  }

  return true;
}
