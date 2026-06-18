import Link from "next/link";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { ProductImageField } from "@/components/domain/product-image-field";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { requireCurrentMerchant } from "@/lib/auth/session";
import { getCurrentMerchantStore } from "@/server/repositories/merchant-repository";
import { createProductAction } from "@/server/actions/merchant-management-actions";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const user = await requireCurrentMerchant();
  const store = await getCurrentMerchantStore(user);
  if (!store) {
    redirect("/delivery");
  }

  return (
    <AppShell>
      <main className="mx-auto max-w-4xl px-4 py-5 md:px-8">
        <PageHeader title="Novo produto" eyebrow="Lojista" action={<Link className="text-sm font-bold text-primary" href="/lojista/produtos">Voltar</Link>} />
        <form action={createProductAction} className="mt-5 grid gap-4 rounded-lg border border-border bg-white p-4">
          <input type="hidden" name="storeId" value={store.id} />
          <ProductFields categories={store.productCategories} />
          <Button type="submit">Criar produto</Button>
        </form>
      </main>
    </AppShell>
  );
}

function ProductFields({ categories }: { categories: { id: string; name: string }[] }) {
  return (
    <>
      <div className="grid gap-3 md:grid-cols-2">
        <label className="grid gap-1 text-sm font-semibold">
          Nome
          <input name="name" className="rounded-lg border border-border px-3 py-2" />
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          Categoria
          <select name="categoryId" className="rounded-lg border border-border px-3 py-2">
            {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          Preco
          <input name="price" inputMode="decimal" className="rounded-lg border border-border px-3 py-2" />
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          Preco promocional
          <input name="promoPrice" inputMode="decimal" className="rounded-lg border border-border px-3 py-2" />
        </label>
      </div>
      <label className="grid gap-1 text-sm font-semibold">
        Descricao
        <textarea name="description" className="min-h-24 rounded-lg border border-border px-3 py-2" />
      </label>
      <ProductImageField />
      <div className="grid gap-2 text-sm md:grid-cols-2">
        <label className="flex items-center gap-2 rounded-lg border border-border p-3">
          <input name="isAvailable" type="checkbox" defaultChecked /> Disponivel
        </label>
        <label className="flex items-center gap-2 rounded-lg border border-border p-3">
          <input name="ageRestricted" type="checkbox" /> Produto 18+
        </label>
      </div>
    </>
  );
}
