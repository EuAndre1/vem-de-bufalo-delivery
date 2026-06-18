import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { AuditInfoBox } from "@/components/domain/audit-info-box";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { requireCurrentAdmin } from "@/lib/auth/session";
import { getPrisma } from "@/lib/db/prisma";
import { formatMoney } from "@/lib/money/format";
import { adminUpsertNeighborhoodAction } from "@/server/actions/admin-governance-actions";

export const dynamic = "force-dynamic";

function reais(cents: number) {
  return (cents / 100).toFixed(2);
}

export default async function AdminNeighborhoodsPage() {
  await requireCurrentAdmin();
  const [cities, neighborhoods] = await Promise.all([
    getPrisma().city.findMany({ orderBy: { name: "asc" } }),
    getPrisma().neighborhood.findMany({
      include: { city: true, _count: { select: { addresses: true } } },
      orderBy: [{ city: { name: "asc" } }, { sortOrder: "asc" }, { name: "asc" }],
    }),
  ]);

  return (
    <AppShell>
      <main className="mx-auto max-w-6xl px-4 py-5 md:px-8">
        <PageHeader eyebrow="Admin" title="Bairros e taxas" description="Gerencie zonas de entrega, taxas e disponibilidade." action={<Link className="text-sm font-bold text-primary" href="/admin">Voltar</Link>} />
        <Card className="mt-5">
          <form action={adminUpsertNeighborhoodAction} className="grid gap-3 md:grid-cols-3">
            <NeighborhoodFields cities={cities} />
            <div className="md:col-span-3"><Button type="submit">Criar bairro</Button></div>
          </form>
        </Card>
        <section className="mt-5 grid gap-3">
          {neighborhoods.map((neighborhood) => (
            <Card key={neighborhood.id}>
              <form action={adminUpsertNeighborhoodAction} className="grid gap-3 md:grid-cols-3">
                <input type="hidden" name="neighborhoodId" value={neighborhood.id} />
                <NeighborhoodFields cities={cities} neighborhood={neighborhood} />
                <div className="flex flex-wrap items-center justify-between gap-3 md:col-span-3">
                  <div className="text-sm text-muted">
                    <Badge tone={neighborhood.isActive ? "success" : "warning"}>{neighborhood.isActive ? "Ativo" : "Inativo"}</Badge>
                    <span className="ml-2">Enderecos {neighborhood._count.addresses} - Taxa {formatMoney(neighborhood.deliveryBaseFee)}</span>
                  </div>
                  <Button type="submit">Salvar bairro</Button>
                </div>
              </form>
            </Card>
          ))}
        </section>
        <div className="mt-3"><AuditInfoBox>Bairro ativo exige cidade ativa. Checkout bloqueia bairro inativo e usa a taxa base cadastrada.</AuditInfoBox></div>
      </main>
    </AppShell>
  );
}

function NeighborhoodFields({
  cities,
  neighborhood,
}: {
  cities: { id: string; name: string; isActive: boolean }[];
  neighborhood?: { cityId: string; name: string; deliveryBaseFee: number; minOrderExtra: number; estimatedDeliveryMinutes: number; sortOrder: number; isActive: boolean };
}) {
  return (
    <>
      <label className="grid gap-1 text-sm font-semibold">
        Cidade
        <select name="cityId" defaultValue={neighborhood?.cityId ?? cities[0]?.id} className="rounded-lg border border-border px-3 py-2">
          {cities.map((city) => <option key={city.id} value={city.id}>{city.name}{city.isActive ? "" : " (inativa)"}</option>)}
        </select>
      </label>
      <label className="grid gap-1 text-sm font-semibold">Bairro<input name="name" defaultValue={neighborhood?.name ?? ""} className="rounded-lg border border-border px-3 py-2" /></label>
      <label className="grid gap-1 text-sm font-semibold">Taxa entrega<input name="deliveryBaseFee" defaultValue={reais(neighborhood?.deliveryBaseFee ?? 0)} className="rounded-lg border border-border px-3 py-2" /></label>
      <label className="grid gap-1 text-sm font-semibold">Minimo adicional<input name="minOrderExtra" defaultValue={reais(neighborhood?.minOrderExtra ?? 0)} className="rounded-lg border border-border px-3 py-2" /></label>
      <label className="grid gap-1 text-sm font-semibold">Tempo adicional<input name="estimatedDeliveryMinutes" type="number" min={0} defaultValue={neighborhood?.estimatedDeliveryMinutes ?? 0} className="rounded-lg border border-border px-3 py-2" /></label>
      <label className="grid gap-1 text-sm font-semibold">Ordem<input name="sortOrder" type="number" min={0} defaultValue={neighborhood?.sortOrder ?? 0} className="rounded-lg border border-border px-3 py-2" /></label>
      <label className="flex items-center gap-2 rounded-lg border border-border p-3 text-sm font-semibold"><input name="isActive" type="checkbox" defaultChecked={neighborhood?.isActive ?? true} /> Ativo</label>
    </>
  );
}
