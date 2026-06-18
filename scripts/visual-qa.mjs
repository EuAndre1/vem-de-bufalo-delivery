import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "@playwright/test";

const baseURL = process.env.VISUAL_QA_BASE_URL ?? "http://127.0.0.1:3200";
const parsedBaseURL = new URL(baseURL);
if (!["localhost", "127.0.0.1", "::1"].includes(parsedBaseURL.hostname)) {
  throw new Error("test:visual usa credenciais demo e so pode executar contra localhost.");
}
const outputDir = resolve(".codex-logs", "visual-qa");
mkdirSync(outputDir, { recursive: true });

const password = "VemDeBufalo@2026";
const scenarios = [
  { name: "01-home", path: "/" },
  { name: "02-delivery", path: "/delivery" },
  { name: "03-store", path: "/lojas/demo-bufalo-burguer" },
  { name: "04-customer-order", path: "/pedido/VDB-1024", email: "cliente@vemdebufalo.local" },
  { name: "05-merchant-dashboard", path: "/lojista", email: "lojista@vemdebufalo.local" },
  { name: "06-merchant-settings", path: "/lojista/configuracoes", email: "lojista@vemdebufalo.local" },
  { name: "07-courier-dashboard", path: "/entregador", email: "entregador@vemdebufalo.local" },
  { name: "08-admin-dashboard", path: "/admin", email: "admin@vemdebufalo.local" },
  { name: "09-admin-stores", path: "/admin/lojas", email: "admin@vemdebufalo.local" },
  { name: "10-admin-users", path: "/admin/usuarios", email: "admin@vemdebufalo.local" },
];

async function login(page, email) {
  const response = await page.request.post(`${baseURL}/api/auth/login`, {
    form: { email, password, next: "/delivery" },
    maxRedirects: 0,
  });

  if (![303, 307, 308].includes(response.status())) {
    throw new Error(`Login falhou para ${email}: HTTP ${response.status()}`);
  }
}

const browser = await chromium.launch({ headless: true });
const results = [];

try {
  for (const scenario of scenarios) {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 1,
      isMobile: true,
      hasTouch: true,
      userAgent:
        "Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 Chrome/124.0 Mobile Safari/537.36",
    });
    const page = await context.newPage();
    const consoleErrors = [];
    const pageErrors = [];

    page.on("console", (message) => {
      if (message.type() === "error") consoleErrors.push(message.text());
    });
    page.on("pageerror", (error) => pageErrors.push(error.message));

    if (scenario.email) await login(page, scenario.email);
    const response = await page.goto(`${baseURL}${scenario.path}`, {
      waitUntil: "networkidle",
      timeout: 90_000,
    });

    const layout = await page.evaluate(() => ({
      viewportWidth: document.documentElement.clientWidth,
      documentWidth: document.documentElement.scrollWidth,
      bodyWidth: document.body.scrollWidth,
      title: document.title,
      heading: document.querySelector("h1")?.textContent?.trim() ?? null,
    }));
    const screenshot = resolve(outputDir, `${scenario.name}.png`);
    await page.screenshot({ path: screenshot, fullPage: true });

    results.push({
      ...scenario,
      status: response?.status() ?? null,
      finalUrl: page.url(),
      screenshot,
      horizontalOverflow: Math.max(layout.documentWidth, layout.bodyWidth) > layout.viewportWidth + 1,
      ...layout,
      consoleErrors,
      pageErrors,
    });

    await context.close();
  }
} finally {
  await browser.close();
}

const reportPath = resolve(outputDir, "report.json");
writeFileSync(reportPath, JSON.stringify(results, null, 2));

for (const result of results) {
  console.log(
    `${result.name}: HTTP ${result.status} | overflow=${result.horizontalOverflow ? "SIM" : "nao"} | ${result.heading ?? result.title}`,
  );
}
console.log(`Relatorio: ${reportPath}`);
