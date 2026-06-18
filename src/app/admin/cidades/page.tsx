import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { AuditInfoBox } from "@/components/domain/audit-info-box";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { requireCurrentAdmin } from "@/lib/auth/session";
import { getPrisma } from "@/lib/db/prisma";
import { adminUpsertCityAction } from "@/server/actions/admin-governance-actions";

export const dynamic = "force-dynamic";

export default async function AdminCitiesPage() {
  await requireCurrentAdmin();
  const cities = await getPrisma().city.findMany({
    include: { _count: { select: { neighborhoods: true, stores: true, orders: true } } },
    orderBy: [{ isActive: "desc" }, { name: "asc" }],
  });

  return (
    <AppShell>
      <main className="mx-auto max-w-5xl px-4 py-5 md:px-8">
        <PageHeader eyebrow="Admin" title="Cidades" description="Gerencie cidades atendidas e disponibilidade operacional." action={<Link className="text-sm font-bold text-primary" href="/admin">Voltar</Link>} />
        <Card className="mt-5">
          <form action={adminUpsertCityAction} className="grid gap-3 md:grid-cols-[1fr_100px_140px_120px] md:items-end">
            <label className="grid gap-1 text-sm font-semibold">Nova cidade<input name="name" className="rounded-lg border border-border px-3 py-2" /></label>
            <label className="grid gap-1 text-sm font-semibold">UF<input name="state" defaultValue="PA" className="rounded-lg border border-border px-3 py-2" /></label>
            <label className="flex items-center gap-2 pb-3 text-sm font-semibold"><input name="isActive" type="checkbox" defaultChecked /> Ativa</label>
            <Button type="submit">Criar</Button>
          </form>
        </Card>
        <section className="mt-5 grid gap-3">
          {cities.map((city) => (
            <Card key={city.id}>
              <form action={adminUpsertCityAction} className="grid gap-3 md:grid-cols-[1fr_90px_120px_1fr_120px] md:items-end">
                <input type="hidden" name="cityId" value={city.id} />
                <label className="grid gap-1 text-sm font-semibold">Cidade<input name="name" defaultValue={city.name} className="rounded-lg border border-border px-3 py-2" /></label>
                <label className="grid gap-1 text-sm font-semibold">UF<input name="state" defaultValue={city.state} className="rounded-lg border border-border px-3 py-2" /></label>
                <label className="flex items-center gap-2 pb-3 text-sm font-semibold"><input name="isActive" type="checkbox" defaultChecked={city.isActive} /> Ativa</label>
                <div className="text-sm text-muted">
                  <Badge tone={city.isActive ? "success" : "warning"}>{city.isActive ? "Ativa" : "Inativa"}</Badge>
                  <p className="mt-2">Bairros {city._count.neighborhoods} - Lojas {city._count.stores} - Pedidos {city._count.orders}</p>
                </div>
                <Button type="submit">Salvar</Button>
              </form>
            </Card>
          ))}
        </section>
        <div className="mt-3"><AuditInfoBox>Cidade com loja ativa nao pode ser desativada. Cidades inativas saem de `/delivery`.</AuditInfoBox></div>
      </main>
    </AppShell>
  );
}
