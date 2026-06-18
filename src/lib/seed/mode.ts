import { DomainError } from "@/lib/domain-error";

export const seedModes = ["dev", "demo", "minimal"] as const;
export type SeedMode = (typeof seedModes)[number];

export function parseSeedMode(input?: string | null): SeedMode {
  const normalized = (input ?? "dev").trim().toLowerCase();
  if (seedModes.includes(normalized as SeedMode)) {
    return normalized as SeedMode;
  }
  throw new DomainError("VALIDATION_ERROR", `Seed mode invalido: ${input}. Use dev, demo ou minimal.`);
}

export function seedModeFromArgs(args: string[], envMode?: string | null): SeedMode {
  const modeArg = args.find((arg) => arg.startsWith("--mode="));
  return parseSeedMode(modeArg ? modeArg.replace("--mode=", "") : envMode);
}

export function canDeleteDemoOperationalData(mode: SeedMode) {
  return mode === "dev" || mode === "demo";
}

export function shouldCreateDemoAccounts(mode: SeedMode) {
  return mode === "dev" || mode === "demo";
}
