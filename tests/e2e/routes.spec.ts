import { expect, test, type Page } from "@playwright/test";

const publicRoutes = ["/", "/delivery", "/lojas/demo-bufalo-burguer", "/manifest.webmanifest"];

async function login(page: Page, email: string) {
  const fallback =
    email.startsWith("admin")
      ? "/admin"
      : email.includes("lojista")
        ? "/lojista"
        : email.includes("entregador")
          ? "/entregador"
          : "/delivery";

  const response = await page.request.post("/api/auth/login", {
    form: {
      email,
      password: "VemDeBufalo@2026",
      next: fallback,
    },
    maxRedirects: 0,
  });

  expect([303, 307, 308]).toContain(response.status());
  await page.goto(fallback);
}

for (const route of publicRoutes) {
  test(`GET ${route} responde com sucesso`, async ({ request }) => {
    const response = await request.get(route);
    expect(response.ok()).toBeTruthy();
  });
}

test("GET loja inexistente retorna 404 controlado", async ({ request }) => {
  const response = await request.get("/lojas/loja-inexistente-pre-piloto");
  expect(response.status()).toBe(404);
});

test("/admin bloqueia anonimo", async ({ page }) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/login/);
});

test("/lojista bloqueia anonimo", async ({ page }) => {
  await page.goto("/lojista");
  await expect(page).toHaveURL(/\/login/);
});

test("/entregador bloqueia anonimo", async ({ page }) => {
  await page.goto("/entregador");
  await expect(page).toHaveURL(/\/login/);
});

test("rotas de gestao bloqueiam perfis indevidos", async ({ page }) => {
  test.setTimeout(90_000);

  await page.goto("/lojista/configuracoes");
  await expect(page).toHaveURL(/\/login/);

  await login(page, "cliente@vemdebufalo.local");
  await page.goto("/lojista/produtos");
  await expect(page).toHaveURL(/\/delivery/);

  await login(page, "entregador@vemdebufalo.local");
  for (const route of ["/admin/lojas", "/admin/usuarios", "/admin/cidades", "/admin/bairros", "/admin/categorias", "/admin/configuracoes", "/lojista/produtos"]) {
    await page.goto(route, { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/delivery/);
  }
});

test("login admin acessa /admin", async ({ page }) => {
  await login(page, "admin@vemdebufalo.local");
  await expect(page).toHaveURL(/\/admin/);
  await expect(page.getByRole("heading", { name: /Operacao Vem de Bufalo/ })).toBeVisible();
});

test("login lojista acessa /lojista", async ({ page }) => {
  await login(page, "lojista@vemdebufalo.local");
  await expect(page).toHaveURL(/\/lojista/);
  await expect(page.getByRole("heading", { name: /Lanche do Porto|Pizzaria Marajoara/ })).toBeVisible();
});

test("cliente acessa pedido seedado VDB-1024", async ({ page }) => {
  await login(page, "cliente@vemdebufalo.local");
  await page.goto("/pedido/VDB-1024");
  await expect(page.getByText("VDB-1024")).toBeVisible();
});

test("fluxo real cliente lojista admin", async ({ browser }) => {
  test.setTimeout(150_000);

  const customerContext = await browser.newContext();
  const customerPage = await customerContext.newPage();
  await login(customerPage, "cliente@vemdebufalo.local");
  await customerPage.goto("/delivery");
  await customerPage.getByRole("link", { name: /Lanche do Porto/ }).click();
  const burgerForm = customerPage.locator("form", { hasText: "Búfalo clássico" });
  await burgerForm.getByLabel("Qtd").fill("1");
  await burgerForm.getByLabel(/Queijo extra/).check();
  await burgerForm.getByRole("button", { name: /Adicionar a sacola/ }).click();
  await expect(customerPage).toHaveURL(/item=bufalo-classico/);
  const beerForm = customerPage.locator("form", { hasText: "Long neck gelada" });
  await beerForm.getByRole("button", { name: /Adicionar a sacola/ }).click();
  await expect(customerPage).toHaveURL(/item=long-neck-gelada/);
  await customerPage.goto("/checkout");
  await expect(customerPage.getByRole("heading", { name: "Checkout" })).toBeVisible();
  await customerPage.getByLabel("Cupom").fill("MARAJO10");
  await customerPage.getByLabel(/Tenho 18 anos/).check();
  await customerPage.getByRole("button", { name: "Enviar pedido para a loja" }).click();
  await customerPage.waitForURL(/\/pedido\/VDB-/, { timeout: 30_000 });
  const publicCode = customerPage.url().split("/pedido/")[1];
  await expect(customerPage.getByText(publicCode)).toBeVisible();
  await expect(customerPage.getByText("Chave Pix:")).toBeVisible();
  await customerPage.getByLabel("Referencia do comprovante").fill("Pix e2e confirmado pelo cliente");
  await customerPage.getByRole("button", { name: "Informar comprovante" }).click();
  await expect(customerPage.getByText("Pix e2e confirmado pelo cliente")).toBeVisible();

  const merchantContext = await browser.newContext();
  const merchantPage = await merchantContext.newPage();
  await login(merchantPage, "lojista@vemdebufalo.local");
  await expect(merchantPage).toHaveURL(/\/lojista/);
  await expect(merchantPage.getByText(publicCode)).toBeVisible();
  const merchantOrderHref = await merchantPage
    .getByRole("article", { name: `Pedido ${publicCode}` })
    .getByRole("link", { name: "Abrir detalhe" })
    .getAttribute("href");
  expect(merchantOrderHref).toBeTruthy();
  await merchantPage.goto(merchantOrderHref!);
  await expect(merchantPage).toHaveURL(new RegExp(`/lojista/pedidos/${publicCode}`));
  const paymentForm = merchantPage.locator("form", { hasText: "Confirmar pagamento" });
  await paymentForm.getByLabel("Observacao").fill("Pix conferido no e2e");
  await paymentForm.getByRole("button", { name: "Confirmar pagamento" }).click();
  await expect(merchantPage.getByText("Pago").first()).toBeVisible();
  await merchantPage.getByRole("button", { name: "Aceitar" }).click();
  await expect(merchantPage.getByRole("button", { name: "Preparando" })).toBeVisible();

  await customerPage.reload();
  await expect(customerPage.getByText("A loja aceitou seu pedido.")).toBeVisible();
  await expect(customerPage.getByText("Pago").first()).toBeVisible();

  await merchantPage.getByRole("button", { name: "Preparando" }).click();
  await expect(merchantPage.getByRole("button", { name: "Pronto" })).toBeVisible();
  await merchantPage.getByRole("button", { name: "Pronto" }).click();
  await expect(merchantPage.getByRole("button", { name: "Saiu para entrega" })).toBeVisible();

  const adminContext = await browser.newContext();
  const adminPage = await adminContext.newPage();
  await login(adminPage, "admin@vemdebufalo.local");
  await expect(adminPage).toHaveURL(/\/admin/);
  await expect(adminPage.getByText(publicCode)).toBeVisible();
  const adminOrderHref = await adminPage
    .locator("article", { hasText: publicCode })
    .getByRole("link", { name: "Auditar" })
    .getAttribute("href");
  expect(adminOrderHref).toBeTruthy();
  await adminPage.goto(adminOrderHref!);
  await expect(adminPage).toHaveURL(new RegExp(`/admin/pedidos/${publicCode}`));
  await expect(adminPage.getByText("AuditLog administrativo")).toBeVisible();
  await expect(adminPage.getByText("PAYMENT_CONFIRMED").first()).toBeVisible();
  const assignmentForm = adminPage.locator("form", { hasText: "Atribuir entregador" });
  await assignmentForm.locator("select[name='courierId']").selectOption({ label: "Entregador Parceiro - Moto" });
  await assignmentForm.getByRole("button", { name: "Atribuir entregador" }).click();
  await expect(adminPage.getByText("Entrega atribuida")).toBeVisible();

  const courierContext = await browser.newContext();
  const courierPage = await courierContext.newPage();
  await login(courierPage, "entregador@vemdebufalo.local");
  await expect(courierPage).toHaveURL(/\/entregador/);
  await expect(courierPage.getByText(publicCode)).toBeVisible();
  const deliveryHref = await courierPage
    .getByRole("article", { name: `Entrega ${publicCode}` })
    .getByRole("link", { name: "Abrir entrega" })
    .getAttribute("href");
  expect(deliveryHref).toBeTruthy();
  await courierPage.goto(deliveryHref!);
  await expect(courierPage).toHaveURL(/\/entregador\/entregas\//);
  const deliveryUrl = courierPage.url();
  await courierPage.getByRole("button", { name: "Aceitar entrega" }).click();
  await expect(courierPage.getByRole("button", { name: "Marcar coletado" })).toBeVisible();
  await courierPage.getByRole("button", { name: "Marcar coletado" }).click();
  await expect(courierPage.getByRole("button", { name: "Marcar em rota" })).toBeVisible();
  await courierPage.getByRole("button", { name: "Marcar em rota" }).click();
  await expect(courierPage.getByRole("button", { name: "Marcar entregue" })).toBeVisible();
  await courierPage.getByRole("button", { name: "Marcar entregue" }).click();
  await expect(courierPage.getByText("Nenhuma acao de entrega disponivel.")).toBeVisible();

  await customerPage.reload();
  await expect(customerPage.getByText("Pedido entregue.")).toBeVisible();

  await adminPage.reload();
  await expect(adminPage.getByText("DELIVERY_STATUS_TRANSITION").first()).toBeVisible();

  const otherCourierContext = await browser.newContext();
  const otherCourierPage = await otherCourierContext.newPage();
  await login(otherCourierPage, "outroentregador@vemdebufalo.local");
  await otherCourierPage.goto(deliveryUrl);
  await expect(otherCourierPage).toHaveURL(/\/entregador$/);

  await customerContext.close();
  await merchantContext.close();
  await adminContext.close();
  await courierContext.close();
  await otherCourierContext.close();
});

test("detalhes operacionais bloqueiam anonimo e lojista de outra loja", async ({ page }) => {
  await page.goto("/lojista/pedidos/VDB-1024");
  await expect(page).toHaveURL(/\/login/);

  await login(page, "outrolojista@vemdebufalo.local");
  await page.goto("/lojista/pedidos/VDB-1024");
  await expect(page).toHaveURL(/\/lojista/);
});

test("detalhe admin bloqueia anonimo", async ({ page }) => {
  await page.goto("/admin/pedidos/VDB-1024");
  await expect(page).toHaveURL(/\/login/);
});

test("cliente cria pedido com dinheiro na entrega", async ({ page }) => {
  test.setTimeout(90_000);
  await login(page, "cliente@vemdebufalo.local");
  await page.goto("/lojas/demo-bufalo-burguer", { waitUntil: "domcontentloaded" });
  const productForm = page.locator("form", { has: page.getByLabel(/Queijo extra/) });
  await productForm.getByLabel(/Queijo extra/).check();
  await productForm.getByRole("button", { name: /Adicionar a sacola/ }).click();
  await expect(page).toHaveURL(/item=bufalo-classico/);
  await page.goto("/checkout");
  await page.getByLabel(/Dinheiro na entrega/).check();
  await page.getByPlaceholder(/Troco para quanto/).fill("100");
  await page.getByRole("button", { name: "Enviar pedido para a loja" }).click();
  await page.waitForURL(/\/pedido\/VDB-/, { timeout: 30_000 });
  await expect(page.getByText("Dinheiro na entrega").first()).toBeVisible();
  await expect(page.getByText(/Troco para/)).toBeVisible();
});

test("cliente cria pedido com cartao na entrega", async ({ page }) => {
  test.setTimeout(90_000);
  await login(page, "cliente@vemdebufalo.local");
  await page.goto("/lojas/demo-bufalo-burguer", { waitUntil: "domcontentloaded" });
  const productForm = page.locator("form", { has: page.getByLabel(/Queijo extra/) });
  await productForm.getByLabel(/Queijo extra/).check();
  await productForm.getByRole("button", { name: /Adicionar a sacola/ }).click();
  await expect(page).toHaveURL(/item=bufalo-classico/);
  await page.goto("/checkout");
  await page.getByLabel(/Cartao na entrega/).check();
  await page.getByRole("button", { name: "Enviar pedido para a loja" }).click();
  await page.waitForURL(/\/pedido\/VDB-/, { timeout: 30_000 });
  await expect(page.getByText("Cartao na entrega").first()).toBeVisible();
  await expect(page.getByText("Nenhum dado de cartao e coletado pelo app.")).toBeVisible();
});
test("painéis financeiros carregam com dados reais", async ({ page }) => {
  await login(page, "lojista@vemdebufalo.local");
  await page.goto("/lojista/financeiro");
  await expect(page.getByRole("heading", { name: /Financeiro do estabelecimento|Lanche do Porto|Pizzaria/ })).toBeVisible();
  await login(page, "admin@vemdebufalo.local");
  await page.goto("/admin/financeiro");
  await expect(page.getByRole("heading", { name: /Financeiro Vem de Bufalo/ })).toBeVisible();
});

test("mobile cliente cria pedido Pix manual", async ({ page }) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await login(page, "cliente@vemdebufalo.local");
  await page.goto("/lojas/demo-bufalo-burguer");
  const productForm = page.locator("form", { has: page.getByLabel(/Queijo extra/) });
  await productForm.getByLabel(/Queijo extra/).check();
  await productForm.getByRole("button", { name: /Adicionar a sacola/ }).click();
  await expect(page).toHaveURL(/item=bufalo-classico/);
  await page.goto("/checkout");
  await expect(page.getByRole("heading", { name: "Checkout" })).toBeVisible();
  await page.getByRole("button", { name: "Enviar pedido para a loja" }).click();
  await page.waitForURL(/\/pedido\/VDB-/, { timeout: 30_000 });
  await expect(page.getByText("Chave Pix:")).toBeVisible();
});

test("mobile paineis lojista entregador e admin carregam", async ({ page }) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 390, height: 844 });

  await login(page, "lojista@vemdebufalo.local");
  await page.goto("/lojista");
  await expect(page.getByRole("heading", { name: /Lanche do Porto|Pizzaria Marajoara/ })).toBeVisible();

  await login(page, "entregador@vemdebufalo.local");
  await page.goto("/entregador");
  await expect(page.getByRole("heading", { name: "Minhas entregas" })).toBeVisible();

  await login(page, "admin@vemdebufalo.local");
  await page.goto("/admin/usuarios");
  await expect(page.getByRole("heading", { name: "Usuarios" })).toBeVisible();
});

test("manifest PWA possui metadados principais", async ({ request }) => {
  const response = await request.get("/manifest.webmanifest");
  expect(response.ok()).toBeTruthy();
  const manifest = await response.json();
  expect(manifest.name).toBeTruthy();
  expect(manifest.short_name).toBeTruthy();
  expect(manifest.start_url).toBeTruthy();
  expect(manifest.icons.length).toBeGreaterThan(0);
});

test("admin governa usuarios cidades bairros categorias e configuracoes", async ({ page }) => {
  test.setTimeout(120_000);

  const stamp = Date.now();
  await login(page, "admin@vemdebufalo.local");

  await page.goto("/admin/usuarios/novo");
  await expect(page.getByRole("heading", { name: "Novo usuario" })).toBeVisible();
  await page.locator("input[name='name']").fill(`Usuario Governanca ${stamp}`);
  await page.locator("input[name='email']").fill(`governanca-${stamp}@vdb.local`);
  await page.locator("input[name='phone']").fill(`+5591777${String(stamp).slice(-6)}`);
  await page.locator("select[name='role']").selectOption("MERCHANT_STAFF");
  await page.locator("input[name='temporaryPassword']").fill("VemDeBufalo@2026");
  await page.getByRole("button", { name: "Criar usuario" }).click();
  await page.waitForURL(/\/admin\/usuarios\/.+created=1/);
  await expect(page.getByRole("heading", { name: new RegExp(`Usuario Governanca ${stamp}`) })).toBeVisible();
  await page.locator("select[name='role']").first().selectOption("COURIER");
  await page.getByRole("button", { name: "Salvar usuario" }).click();
  await page.waitForURL(/updated=1/);

  await page.goto("/admin/cidades");
  await expect(page.getByRole("heading", { name: "Cidades" })).toBeVisible();
  await page.locator("input[name='name']").first().fill(`Cidade Teste ${stamp}`);
  await page.locator("input[name='state']").first().fill("PA");
  await page.getByRole("button", { name: "Criar" }).click();
  await page.waitForURL(/updated=1/);
  await expect(page.locator(`input[value="Cidade Teste ${stamp}"]`)).toBeVisible();

  await page.goto("/admin/bairros");
  await expect(page.getByRole("heading", { name: "Bairros e taxas" })).toBeVisible();
  await page.locator("input[name='name']").first().fill(`Bairro Teste ${stamp}`);
  await page.locator("input[name='deliveryBaseFee']").first().fill("9.50");
  await page.locator("input[name='minOrderExtra']").first().fill("3.00");
  await page.locator("input[name='estimatedDeliveryMinutes']").first().fill("12");
  await page.getByRole("button", { name: "Criar bairro" }).click();
  await page.waitForURL(/updated=1/);
  await expect(page.locator(`input[value="Bairro Teste ${stamp}"]`)).toBeVisible();

  await page.goto("/admin/categorias");
  await expect(page.getByRole("heading", { name: "Categorias globais" })).toBeVisible();
  await page.locator("input[name='name']").first().fill(`Categoria ${stamp}`);
  await page.locator("input[name='slug']").first().fill(`categoria-${stamp}`);
  await page.locator("input[name='sortOrder']").first().fill("99");
  await page.getByRole("button", { name: "Criar" }).click();
  await page.waitForURL(/updated=1/);
  await expect(page.locator(`input[value="Categoria ${stamp}"]`)).toBeVisible();

  await page.goto("/admin/configuracoes");
  await expect(page.getByRole("heading", { name: "Configuracoes da plataforma" })).toBeVisible();
  await expect(page.locator("input[name='key']").nth(1)).toHaveValue("support.whatsapp");
  await page.locator("input[name='value']").nth(1).fill("+5591999999999");
  await page.locator("form").nth(1).getByRole("button", { name: "Salvar" }).click();
  await page.waitForURL(/updated=1/);
});

test("admin faz onboarding real de loja com dono e midia", async ({ page }) => {
  test.setTimeout(90_000);

  const stamp = Date.now();
  const storeName = `Loja Onboarding ${stamp}`;
  const slug = `loja-onboarding-${stamp}`;

  await login(page, "admin@vemdebufalo.local");
  await page.goto("/admin/lojas/nova");
  await expect(page.getByRole("heading", { name: "Nova loja" })).toBeVisible();
  await page.locator("input[name='name']").fill(storeName);
  await page.locator("input[name='slug']").fill(slug);
  await page.locator("select[name='cityId']").selectOption({ index: 1 });
  await page.locator("select[name='categoryId']").selectOption({ index: 1 });
  await page.locator("select[name='status']").selectOption("ACTIVE");
  await page.locator("input[name='commissionRate']").fill("12");
  await page.locator("input[name='phone']").fill(`+5591888${String(stamp).slice(-6)}`);
  await page.locator("input[name='whatsapp']").fill(`+5591888${String(stamp).slice(-6)}`);
  await page.locator("input[name='minOrderValue']").fill("20.00");
  await page.locator("input[name='avgPrepTimeMinutes']").fill("25");
  await page.locator("input[name='logoUrl']").fill("https://cdn.example.com/logo.png");
  await page.locator("input[name='coverUrl']").fill("https://cdn.example.com/capa.webp");
  await page.locator("select[name='ownerId']").selectOption({ index: 1 });
  await page.getByRole("button", { name: "Criar loja" }).click();
  await page.waitForURL(/\/admin\/lojas\/.+created=1/);
  await expect(page.getByRole("heading", { name: storeName })).toBeVisible();

  await page.goto("/delivery");
  await expect(page.getByRole("link", { name: new RegExp(storeName) })).toBeVisible();
});

test("lojista gerencia loja cardapio e disponibilidade", async ({ page }) => {
  test.setTimeout(120_000);

  await login(page, "lojista@vemdebufalo.local");
  await page.goto("/lojista/configuracoes");
  await expect(page.getByRole("heading", { name: "Configuracoes da loja" })).toBeVisible();
  await page.getByLabel("Pedido minimo").fill("26.00");
  await page.getByLabel("Tempo medio de preparo").fill("34");
  await page.locator("input[name='logoUrl']").fill("https://cdn.example.com/lojista-logo.png");
  await page.locator("input[name='coverUrl']").fill("https://cdn.example.com/lojista-capa.webp");
  await page.getByRole("button", { name: "Salvar configuracoes" }).click();
  await page.waitForURL(/updated=1/);

  await page.getByRole("button", { name: "Fechar loja agora" }).click();
  await page.waitForURL(/openStatus=updated/);
  await page.goto("/lojas/demo-bufalo-burguer");
  await expect(page.getByText(/nao recebe pedido|Indisponivel para pedido/i).first()).toBeVisible();

  await page.goto("/lojista/configuracoes");
  await page.getByRole("button", { name: "Abrir loja agora" }).click();
  await page.waitForURL(/openStatus=updated/);

  await page.goto("/lojista/horarios");
  await expect(page.getByRole("heading", { name: "Horarios da loja" })).toBeVisible();
  await page.locator("input[name='closeTime']").first().fill("12:00");
  await page.getByRole("button", { name: "Salvar" }).first().click();
  await page.waitForURL(/updated=1/);
  await page.goto("/lojista/horarios");
  await page.locator("form", { hasText: "Novo intervalo" }).first().locator("input[name='openTime']").fill("18:00");
  await page.locator("form", { hasText: "Novo intervalo" }).first().locator("input[name='closeTime']").fill("23:00");
  await page.getByRole("button", { name: "Adicionar intervalo" }).first().click();
  await page.waitForURL(/updated=1/);

  await page.goto("/lojista/categorias");
  const categoryName = `Teste E2E ${Date.now()}`;
  await page.getByPlaceholder("Nova categoria").fill(categoryName);
  await page.getByRole("button", { name: "Criar" }).click();
  await page.waitForURL(/created=1/);
  await expect(page.locator(`input[value="${categoryName}"]`)).toBeVisible();

  await page.goto("/lojista/produtos/novo");
  const productName = `Suco e2e ${Date.now()}`;
  await page.getByLabel("Nome").fill(productName);
  await page.locator("input[name='price']").fill("26.00");
  await page.locator("input[name='imageUrl']").fill("https://cdn.example.com/produto.png");
  await page.getByLabel("Descricao").fill("Produto criado pelo fluxo e2e");
  await page.getByRole("button", { name: "Criar produto" }).click();
  await page.waitForURL(/created=1/);
  await expect(page.getByRole("heading", { name: productName })).toBeVisible();

  await page.getByLabel("Grupo").fill("Tamanho");
  await page.getByRole("button", { name: "Criar grupo" }).click();
  await page.waitForURL(/addonGroup=created/);
  await page.getByLabel("Nova opcao").fill("Grande");
  await page.locator("form", { hasText: "Nova opcao" }).getByLabel("Preco").fill("2.00");
  await page.getByRole("button", { name: "Adicionar" }).click();
  await page.waitForURL(/addonOption=created/);

  await page.getByLabel("Disponivel").uncheck();
  await page.getByRole("button", { name: "Salvar produto" }).click();
  await page.waitForURL(/updated=1/);
  const productEditUrl = page.url();
  await page.goto("/lojas/demo-bufalo-burguer");
  await expect(page.getByRole("heading", { name: productName })).toBeVisible();
  await expect(page.locator("form", { hasText: productName }).getByRole("button", { name: /Adicionar a sacola/ })).toBeDisabled();

  await page.goto(productEditUrl);
  await page.getByLabel("Disponivel").check();
  await page.getByRole("button", { name: "Salvar produto" }).click();
  await page.waitForURL(/updated=1/);
});

test("admin suspende e reativa loja refletindo no cliente", async ({ page }) => {
  test.setTimeout(90_000);

  await login(page, "admin@vemdebufalo.local");
  await page.goto("/admin/lojas");
  await expect(page.getByRole("heading", { name: "Lojas" })).toBeVisible();
  const storeForm = page.locator("form", { hasText: "Lanche do Porto" });
  await storeForm.locator("select[name='status']").selectOption("SUSPENDED");
  await storeForm.getByRole("button", { name: "Salvar" }).click();
  await page.waitForURL(/updated=1/);

  await page.goto("/lojas/demo-bufalo-burguer");
  await expect(page.getByText(/Indisponivel para pedido|inativa ou suspensa/i).first()).toBeVisible();

  await page.goto("/admin/lojas");
  const updatedForm = page.locator("form", { hasText: "Lanche do Porto" });
  await updatedForm.locator("select[name='status']").selectOption("ACTIVE");
  await updatedForm.locator("input[name='commissionRate']").fill("0.10");
  await updatedForm.getByRole("button", { name: "Salvar" }).click();
  await page.waitForURL(/updated=1/);
});
