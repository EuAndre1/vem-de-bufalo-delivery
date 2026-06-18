import Link from "next/link";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { Badge } from "@/components/ui/badge";
import { requireCurrentMerchant } from "@/lib/auth/session";
import { getCurrentMerchantStore } from "@/server/repositories/merchant-repository";
import { createProductCategoryAction, updateProductCategoryAction } from "@/server/actions/merchant-management-actions";

export const dynamic = "force-dynamic";

export default async function MerchantCategoriesPage() {
  const user = await requireCurrentMerchant();
  const store = await getCurrentMerchantStore(user);
  if (!store) {
    redirect("/delivery");
  }

  return (
    <AppShell>
      <main className="mx-auto max-w-5xl px-4 py-5 md:px-8">
        <PageHeader
          eyebrow="Lojista"
          title="Categorias do cardapio"
          description="Categorias pertencem a loja e controlam a organizacao publica do cardapio."
          action={<Link className="text-sm font-bold text-primary" href="/lojista">Voltar</Link>}
        />
        <Card className="mt-5">
          <form action={createProductCategoryAction} className="grid gap-3 md:grid-cols-[1fr_120px_160px]">
            <input type="hidden" name="storeId" value={store.id} />
            <input name="name" placeholder="Nova categoria" className="rounded-lg border border-border px-3 py-2" />
            <input name="sortOrder" type="number" min={0} defaultValue={0} className="rounded-lg border border-border px-3 py-2" />
            <Button type="submit">Criar</Button>
          </form>
        </Card>
        <section className="mt-4 grid gap-3">
          {store.productCategories.map((category) => (
            <Card key={category.id}>
              <form action={updateProductCategoryAction} className="grid gap-3 md:grid-cols-[1fr_120px_130px_160px] md:items-end">
                <input type="hidden" name="categoryId" value={category.id} />
                <label className="grid gap-1 text-sm font-semibold">
                  Nome
                  <input name="name" defaultValue={category.name} className="rounded-lg border border-border px-3 py-2" />
                </label>
                <label className="grid gap-1 text-sm font-semibold">
                  Ordem
                  <input name="sortOrder" type="number" min={0} defaultValue={category.sortOrder} className="rounded-lg border border-border px-3 py-2" />
                </label>
                <label className="flex items-center gap-2 pb-3 text-sm font-semibold">
                  <input name="isActive" type="checkbox" defaultChecked={category.isActive} /> Ativa
                </label>
                <div className="grid gap-2">
                  <Badge tone={category.isActive ? "success" : "warning"}>{category.isActive ? "Ativa" : "Inativa"}</Badge>
                  <Button type="submit">Salvar</Button>
                </div>
              </form>
            </Card>
          ))}
        </section>
      </main>
    </AppShell>
  );
}
