import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { ProductImageField } from "@/components/domain/product-image-field";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { requireCurrentMerchant } from "@/lib/auth/session";
import { getPrisma } from "@/lib/db/prisma";
import { formatMoney } from "@/lib/money/format";
import { getCurrentMerchantStore } from "@/server/repositories/merchant-repository";
import {
  createAddonGroupAction,
  createAddonOptionAction,
  updateAddonGroupAction,
  updateAddonOptionAction,
  updateProductAction,
} from "@/server/actions/merchant-management-actions";

export const dynamic = "force-dynamic";

function reais(cents?: number | null) {
  return cents === null || cents === undefined ? "" : (cents / 100).toFixed(2);
}

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const [{ id }, user] = await Promise.all([params, requireCurrentMerchant()]);
  const store = await getCurrentMerchantStore(user);
  if (!store) {
    redirect("/delivery");
  }

  const product = await getPrisma().product.findUnique({
    where: { id },
    include: {
      category: true,
      addonGroups: { orderBy: { sortOrder: "asc" }, include: { options: { orderBy: { sortOrder: "asc" } } } },
    },
  });

  if (!product || product.storeId !== store.id) {
    notFound();
  }

  return (
    <AppShell>
      <main className="mx-auto max-w-5xl px-4 py-5 md:px-8">
        <PageHeader
          eyebrow="Lojista"
          title={product.name}
          description="Edite dados do produto e seus adicionais. Alteracoes afetam cardapio, carrinho e checkout imediatamente."
          action={<Link className="text-sm font-bold text-primary" href="/lojista/produtos">Voltar</Link>}
        />
        <form action={updateProductAction} className="mt-5 grid gap-4 rounded-lg border border-border bg-white p-4">
          <input type="hidden" name="productId" value={product.id} />
          <div className="grid gap-3 md:grid-cols-2">
            <label className="grid gap-1 text-sm font-semibold">
              Nome
              <input name="name" defaultValue={product.name} className="rounded-lg border border-border px-3 py-2" />
            </label>
            <label className="grid gap-1 text-sm font-semibold">
              Categoria
              <select name="categoryId" defaultValue={product.categoryId} className="rounded-lg border border-border px-3 py-2">
                {store.productCategories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
              </select>
            </label>
            <label className="grid gap-1 text-sm font-semibold">
              Preco
              <input name="price" defaultValue={reais(product.price)} className="rounded-lg border border-border px-3 py-2" />
            </label>
            <label className="grid gap-1 text-sm font-semibold">
              Preco promocional
              <input name="promoPrice" defaultValue={reais(product.promoPrice)} className="rounded-lg border border-border px-3 py-2" />
            </label>
          </div>
          <label className="grid gap-1 text-sm font-semibold">
            Descricao
            <textarea name="description" defaultValue={product.description ?? ""} className="min-h-24 rounded-lg border border-border px-3 py-2" />
          </label>
          <ProductImageField imageUrl={product.imageUrl} />
          <div className="grid gap-2 text-sm md:grid-cols-2">
            <label className="flex items-center gap-2 rounded-lg border border-border p-3">
              <input name="isAvailable" type="checkbox" defaultChecked={product.isAvailable} /> Disponivel
            </label>
            <label className="flex items-center gap-2 rounded-lg border border-border p-3">
              <input name="ageRestricted" type="checkbox" defaultChecked={product.ageRestricted} /> Produto 18+
            </label>
          </div>
          <Button type="submit">Salvar produto</Button>
        </form>

        <section className="mt-6">
          <h2 className="text-xl font-black">Adicionais</h2>
          <Card className="mt-3">
            <form action={createAddonGroupAction} className="grid gap-3 md:grid-cols-[1fr_120px_120px_140px_140px] md:items-end">
              <input type="hidden" name="productId" value={product.id} />
              <label className="grid gap-1 text-sm font-semibold">Grupo<input name="name" className="rounded-lg border border-border px-3 py-2" /></label>
              <label className="grid gap-1 text-sm font-semibold">Min<input name="minSelect" type="number" min={0} defaultValue={0} className="rounded-lg border border-border px-3 py-2" /></label>
              <label className="grid gap-1 text-sm font-semibold">Max<input name="maxSelect" type="number" min={0} defaultValue={1} className="rounded-lg border border-border px-3 py-2" /></label>
              <label className="flex items-center gap-2 pb-3 text-sm font-semibold"><input name="required" type="checkbox" /> Obrigatorio</label>
              <Button type="submit">Criar grupo</Button>
            </form>
          </Card>

          <div className="mt-3 grid gap-3">
            {product.addonGroups.map((group) => (
              <Card key={group.id}>
                <form action={updateAddonGroupAction} className="grid gap-3 md:grid-cols-[1fr_90px_90px_130px_130px] md:items-end">
                  <input type="hidden" name="addonGroupId" value={group.id} />
                  <label className="grid gap-1 text-sm font-semibold">Grupo<input name="name" defaultValue={group.name} className="rounded-lg border border-border px-3 py-2" /></label>
                  <label className="grid gap-1 text-sm font-semibold">Min<input name="minSelect" type="number" min={0} defaultValue={group.minSelect} className="rounded-lg border border-border px-3 py-2" /></label>
                  <label className="grid gap-1 text-sm font-semibold">Max<input name="maxSelect" type="number" min={0} defaultValue={group.maxSelect} className="rounded-lg border border-border px-3 py-2" /></label>
                  <div className="grid gap-1 pb-2 text-sm font-semibold">
                    <label className="flex items-center gap-2"><input name="required" type="checkbox" defaultChecked={group.required} /> Obrigatorio</label>
                    <label className="flex items-center gap-2"><input name="isActive" type="checkbox" defaultChecked={group.isActive} /> Ativo</label>
                  </div>
                  <Button type="submit">Salvar grupo</Button>
                </form>
                <div className="mt-4 grid gap-2">
                  {group.options.map((option) => (
                    <form key={option.id} action={updateAddonOptionAction} className="grid gap-2 rounded-lg border border-border p-3 md:grid-cols-[1fr_120px_130px_120px] md:items-end">
                      <input type="hidden" name="addonOptionId" value={option.id} />
                      <label className="grid gap-1 text-sm font-semibold">Opcao<input name="name" defaultValue={option.name} className="rounded-lg border border-border px-3 py-2" /></label>
                      <label className="grid gap-1 text-sm font-semibold">Preco<input name="price" defaultValue={reais(option.price)} className="rounded-lg border border-border px-3 py-2" /></label>
                      <label className="flex items-center gap-2 pb-3 text-sm font-semibold"><input name="isAvailable" type="checkbox" defaultChecked={option.isAvailable} /> Ativa</label>
                      <Button type="submit">Salvar opcao</Button>
                    </form>
                  ))}
                  <form action={createAddonOptionAction} className="grid gap-2 rounded-lg border border-dashed border-border p-3 md:grid-cols-[1fr_120px_130px] md:items-end">
                    <input type="hidden" name="addonGroupId" value={group.id} />
                    <label className="grid gap-1 text-sm font-semibold">Nova opcao<input name="name" className="rounded-lg border border-border px-3 py-2" /></label>
                    <label className="grid gap-1 text-sm font-semibold">Preco<input name="price" defaultValue="0.00" className="rounded-lg border border-border px-3 py-2" /></label>
                    <Button type="submit">Adicionar</Button>
                  </form>
                </div>
              </Card>
            ))}
          </div>
        </section>

        <p className="mt-4 text-sm text-muted">Preco atual exibido ao cliente: {formatMoney(product.promoPrice ?? product.price)}.</p>
      </main>
    </AppShell>
  );
}
