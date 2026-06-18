import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { StoreVisibilityBadge } from "@/components/domain/store-visibility-badge";
import { requireCurrentAdmin } from "@/lib/auth/session";
import { getPrisma } from "@/lib/db/prisma";
import { adminUpdateStoreAction } from "@/server/actions/merchant-management-actions";

export const dynamic = "force-dynamic";

export default async function AdminStoresPage() {
  await requireCurrentAdmin();
  const stores = await getPrisma().store.findMany({
    include: {
      city: true,
      owner: true,
      category: true,
      products: { take: 4, orderBy: { name: "asc" } },
    },
    orderBy: [{ status: "asc" }, { name: "asc" }],
  });

  return (
    <AppShell>
      <main className="mx-auto max-w-6xl px-4 py-5 md:px-8">
        <PageHeader
          eyebrow="Admin"
          title="Lojas"
          description="Controle status, comissao e visao operacional das lojas da plataforma."
          action={<Link href="/admin/lojas/nova"><Button>Nova loja</Button></Link>}
        />
        <Link className="mt-2 inline-block text-sm font-bold text-primary" href="/admin">Voltar ao admin</Link>
        <section className="mt-5 grid gap-3">
          {stores.map((store) => (
            <Card key={store.id}>
              <form action={adminUpdateStoreAction} className="grid gap-4">
                <input type="hidden" name="storeId" value={store.id} />
                <div className="grid gap-3 md:grid-cols-[1fr_160px_130px_120px] md:items-end">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-black">{store.name}</h2>
                      <StoreVisibilityBadge status={store.status} isOpen={store.isOpen} />
                      <Link className="text-sm font-bold text-primary" href={`/admin/lojas/${store.id}`}>Editar cadastro</Link>
                    </div>
                    <p className="mt-1 text-sm text-muted">
                      {store.city.name} - {store.category.name} - Dono: {store.owner.name}
                    </p>
                    <p className="mt-2 text-xs text-muted">
                      Produtos: {store.products.map((product) => product.name).join(", ") || "nenhum produto"}
                    </p>
                  </div>
                  <label className="grid gap-1 text-sm font-semibold">
                    Status
                    <select name="status" defaultValue={store.status} className="rounded-lg border border-border px-3 py-2">
                      <option value="PENDING">Pendente</option>
                      <option value="ACTIVE">Ativa</option>
                      <option value="SUSPENDED">Suspensa</option>
                    </select>
                  </label>
                  <label className="grid gap-1 text-sm font-semibold">
                    Comissao
                    <input name="commissionRate" defaultValue={Number(store.commissionRate).toFixed(2)} className="rounded-lg border border-border px-3 py-2" />
                  </label>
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
