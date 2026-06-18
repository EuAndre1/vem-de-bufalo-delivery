import { resolve } from "node:path";
import { createBackup, timestamp } from "./postgres-docker.mjs";

const requestedPath = process.argv.find((arg) => arg.startsWith("--output="))?.slice("--output=".length);
const outputPath = requestedPath ?? resolve("backups", `vem-de-bufalo-${timestamp()}.dump`);

try {
  const backupPath = createBackup(outputPath);
  console.log(`Backup criado: ${backupPath}`);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
