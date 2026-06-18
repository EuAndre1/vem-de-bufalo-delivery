import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { AuditInfoBox } from "@/components/domain/audit-info-box";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { requireCurrentAdmin } from "@/lib/auth/session";
import { getPrisma } from "@/lib/db/prisma";
import { adminUpsertGlobalCategoryAction } from "@/server/actions/admin-governance-actions";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  await requireCurrentAdmin();
  const categories = await getPrisma().globalCategory.findMany({
    include: { _count: { select: { stores: true } } },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });

  return (
    <AppShell>
      <main className="mx-auto max-w-5xl px-4 py-5 md:px-8">
        <PageHeader eyebrow="Admin" title="Categorias globais" description="Controle os filtros publicos e categorias principais de lojas." action={<Link className="text-sm font-bold text-primary" href="/admin">Voltar</Link>} />
        <Card className="mt-5">
          <form action={adminUpsertGlobalCategoryAction} className="grid gap-3 md:grid-cols-[1fr_1fr_90px_90px_110px_110px] md:items-end">
            <CategoryFields />
            <Button type="submit">Criar</Button>
          </form>
        </Card>
        <section className="mt-5 grid gap-3">
          {categories.map((category) => (
            <Card key={category.id}>
              <form action={adminUpsertGlobalCategoryAction} className="grid gap-3 md:grid-cols-[1fr_1fr_90px_90px_1fr_120px] md:items-end">
                <input type="hidden" name="categoryId" value={category.id} />
                <CategoryFields category={category} />
                <div className="text-sm text-muted">
                  <Badge tone={category.isActive ? "success" : "warning"}>{category.isActive ? "Ativa" : "Inativa"}</Badge>
                  <p className="mt-2">Lojas vinculadas: {category._count.stores}</p>
                </div>
                <Button type="submit">Salvar</Button>
              </form>
            </Card>
          ))}
        </section>
        <div className="mt-3"><AuditInfoBox>Categorias inativas saem dos filtros publicos, mas lojas vinculadas continuam sem quebrar historico.</AuditInfoBox></div>
      </main>
    </AppShell>
  );
}

function CategoryFields({ category }: { category?: { name: string; slug: string; icon: string | null; sortOrder: number; isActive: boolean } }) {
  return (
    <>
      <label className="grid gap-1 text-sm font-semibold">Nome<input name="name" defaultValue={category?.name ?? ""} className="rounded-lg border border-border px-3 py-2" /></label>
      <label className="grid gap-1 text-sm font-semibold">Slug<input name="slug" defaultValue={category?.slug ?? ""} className="rounded-lg border border-border px-3 py-2" /></label>
      <label className="grid gap-1 text-sm font-semibold">Icone<input name="icon" defaultValue={category?.icon ?? ""} className="rounded-lg border border-border px-3 py-2" /></label>
      <label className="grid gap-1 text-sm font-semibold">Ordem<input name="sortOrder" type="number" min={0} defaultValue={category?.sortOrder ?? 0} className="rounded-lg border border-border px-3 py-2" /></label>
      <label className="flex items-center gap-2 pb-3 text-sm font-semibold"><input name="isActive" type="checkbox" defaultChecked={category?.isActive ?? true} /> Ativa</label>
    </>
  );
}
