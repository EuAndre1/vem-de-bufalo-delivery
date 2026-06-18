import { closeSync, mkdirSync, openSync } from "node:fs";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";

const databaseName = process.env.POSTGRES_DB ?? "vem_de_bufalo";
const databaseUser = process.env.POSTGRES_USER ?? "vem_de_bufalo";

function runDockerCompose(args, stdio) {
  const result = spawnSync("docker", ["compose", ...args], {
    cwd: process.cwd(),
    stdio,
    shell: false,
  });

  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`docker compose falhou com codigo ${result.status ?? "desconhecido"}.`);
  }
}

export function createBackup(outputPath) {
  const absolutePath = resolve(outputPath);
  mkdirSync(resolve(absolutePath, ".."), { recursive: true });
  const output = openSync(absolutePath, "w");

  try {
    runDockerCompose(
      [
        "exec",
        "-T",
        "postgres",
        "pg_dump",
        "-U",
        databaseUser,
        "-d",
        databaseName,
        "--format=custom",
        "--no-owner",
        "--no-privileges",
      ],
      ["inherit", output, "inherit"],
    );
  } finally {
    closeSync(output);
  }

  return absolutePath;
}

export function restoreBackup(inputPath) {
  const absolutePath = resolve(inputPath);
  const input = openSync(absolutePath, "r");

  try {
    runDockerCompose(
      [
        "exec",
        "-T",
        "postgres",
        "pg_restore",
        "-U",
        databaseUser,
        "-d",
        databaseName,
        "--clean",
        "--if-exists",
        "--no-owner",
        "--no-privileges",
        "--exit-on-error",
      ],
      [input, "inherit", "inherit"],
    );
  } finally {
    closeSync(input);
  }

  return absolutePath;
}

export function timestamp() {
  return new Date().toISOString().replace(/[:.]/g, "-");
}
