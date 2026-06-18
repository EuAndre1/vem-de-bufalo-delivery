import { spawnSync } from "node:child_process";

const npmCommand = process.platform === "win32" ? "npm.cmd" : "npm";
const npxCommand = process.platform === "win32" ? "npx.cmd" : "npx";

function run(command, args) {
  const result = spawnSync(command, args, {
    cwd: process.cwd(),
    stdio: "inherit",
    shell: process.platform === "win32",
  });

  if (result.error) throw result.error;
  return result.status ?? 1;
}

let exitCode = run(npmCommand, ["run", "db:seed"]);

if (exitCode === 0) {
  exitCode = run(npmCommand, ["run", "build"]);
}

if (exitCode === 0) {
  exitCode = run(npxCommand, ["playwright", "test"]);
}

const cleanupCode = run(npmCommand, ["run", "db:seed"]);
if (cleanupCode !== 0) {
  console.error("Falha ao restaurar o baseline demo depois do E2E.");
  exitCode = exitCode === 0 ? cleanupCode : exitCode;
}

process.exit(exitCode);
