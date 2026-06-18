import { existsSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { createBackup, restoreBackup, timestamp } from "./postgres-docker.mjs";

const CONFIRMATION = "RESTORE_VEM_DE_BUFALO";
const inputPath = process.argv.find((arg) => arg.startsWith("--file="))?.slice("--file=".length);
const confirmed = process.argv.includes(`--confirm=${CONFIRMATION}`);

if (!inputPath || !confirmed) {
  console.error(
    `Uso: npm run db:restore -- --file=backups/arquivo.dump --confirm=${CONFIRMATION}`,
  );
  process.exit(1);
}

const absoluteInputPath = resolve(inputPath);
if (!existsSync(absoluteInputPath) || !statSync(absoluteInputPath).isFile()) {
  console.error(`Arquivo de backup nao encontrado: ${absoluteInputPath}`);
  process.exit(1);
}

try {
  const safetyBackup = createBackup(resolve("backups", `pre-restore-${timestamp()}.dump`));
  console.log(`Backup de seguranca criado antes do restore: ${safetyBackup}`);
  const restoredPath = restoreBackup(absoluteInputPath);
  console.log(`Restore concluido a partir de: ${restoredPath}`);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
