import Link from "next/link";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { Badge } from "@/components/ui/badge";
import { StoreMediaFields } from "@/components/domain/store-media-fields";
import { requireCurrentMerchant } from "@/lib/auth/session";
import { formatMoney } from "@/lib/money/format";
import { getStoreOperationalStatus } from "@/lib/stores/schedule";
import { getCurrentMerchantStore } from "@/server/repositories/merchant-repository";
import {
  toggleStoreOpenAction,
  updateMerchantStoreSettingsAction,
} from "@/server/actions/merchant-management-actions";

export const dynamic = "force-dynamic";

function reais(cents: number) {
  return (cents / 100).toFixed(2);
}

export default async function MerchantSettingsPage() {
  const user = await requireCurrentMerchant();
  const store = await getCurrentMerchantStore(user);

  if (!store) {
    redirect("/delivery");
  }

  const operational = getStoreOperationalStatus({
    status: store.status,
    manualOpen: store.isOpen,
    schedules: store.schedules ?? [],
  });

  return (
    <AppShell>
      <main className="mx-auto max-w-4xl px-4 py-5 md:px-8">
        <PageHeader
          eyebrow="Lojista"
          title="Configuracoes da loja"
          description="Edite dados operacionais que afetam vitrine, checkout e formas de pagamento."
          action={<Link className="text-sm font-bold text-primary" href="/lojista">Voltar</Link>}
        />

        <section className="mt-5 grid gap-3 md:grid-cols-[1fr_220px]">
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-black">Status operacional</h2>
                <p className="mt-1 text-sm text-muted">{operational.reason}</p>
              </div>
              <Badge tone={operational.canReceiveOrders ? "success" : "warning"}>
                {operational.canReceiveOrders ? "Recebendo pedidos" : "Nao recebe pedidos"}
              </Badge>
            </div>
          </Card>
          <form action={toggleStoreOpenAction} className="grid gap-2 rounded-lg border border-border bg-white p-4">
            <input type="hidden" name="storeId" value={store.id} />
            <input type="hidden" name="isOpen" value={store.isOpen ? "false" : "true"} />
            <Button type="submit" variant={store.isOpen ? "danger" : "secondary"}>
              {store.isOpen ? "Fechar loja agora" : "Abrir loja agora"}
            </Button>
          </form>
        </section>

        <form action={updateMerchantStoreSettingsAction} className="mt-5 grid gap-4 rounded-lg border border-border bg-white p-4">
          <input type="hidden" name="storeId" value={store.id} />
          <div className="grid gap-3 md:grid-cols-2">
            <label className="grid gap-1 text-sm font-semibold">
              Nome da loja
              <input name="name" defaultValue={store.name} className="rounded-lg border border-border px-3 py-2" />
            </label>
            <label className="grid gap-1 text-sm font-semibold">
              Telefone
              <input name="phone" defaultValue={store.phone ?? ""} className="rounded-lg border border-border px-3 py-2" />
            </label>
            <label className="grid gap-1 text-sm font-semibold">
              WhatsApp
              <input name="whatsapp" defaultValue={store.whatsapp ?? ""} className="rounded-lg border border-border px-3 py-2" />
            </label>
            <label className="grid gap-1 text-sm font-semibold">
              Pedido minimo
              <input name="minOrderValue" defaultValue={reais(store.minOrderValue)} className="rounded-lg border border-border px-3 py-2" />
            </label>
            <label className="grid gap-1 text-sm font-semibold">
              Tempo medio de preparo
              <input name="avgPrepTimeMinutes" type="number" min={1} max={240} defaultValue={store.avgPrepTimeMinutes} className="rounded-lg border border-border px-3 py-2" />
            </label>
            <label className="grid gap-1 text-sm font-semibold">
              Chave Pix manual
              <input name="pixKey" defaultValue={store.pixKey ?? ""} className="rounded-lg border border-border px-3 py-2" />
            </label>
          </div>

          <label className="grid gap-1 text-sm font-semibold">
            Descricao
            <textarea name="description" defaultValue={store.description ?? ""} className="min-h-24 rounded-lg border border-border px-3 py-2" />
          </label>

          <StoreMediaFields logoUrl={store.logoUrl} coverUrl={store.coverUrl} />

          <div className="grid gap-2 text-sm md:grid-cols-2">
            <label className="flex items-center gap-2 rounded-lg border border-border p-3">
              <input name="acceptsPixManual" type="checkbox" defaultChecked={store.acceptsPixManual} /> Aceita Pix manual
            </label>
            <label className="flex items-center gap-2 rounded-lg border border-border p-3">
              <input name="acceptsCash" type="checkbox" defaultChecked={store.acceptsCash} /> Aceita dinheiro
            </label>
            <label className="flex items-center gap-2 rounded-lg border border-border p-3">
              <input name="acceptsCardOnDelivery" type="checkbox" defaultChecked={store.acceptsCardOnDelivery} /> Aceita cartao na entrega
            </label>
            <label className="flex items-center gap-2 rounded-lg border border-border p-3">
              <input name="isOpen" type="checkbox" defaultChecked={store.isOpen} /> Aberta manualmente
            </label>
            <label className="flex items-center gap-2 rounded-lg border border-border p-3">
              <input name="acceptsDelivery" type="checkbox" defaultChecked={store.serviceMode !== "PICKUP"} /> Aceita delivery
            </label>
            <label className="flex items-center gap-2 rounded-lg border border-border p-3">
              <input name="acceptsPickup" type="checkbox" defaultChecked={store.serviceMode !== "DELIVERY"} /> Aceita retirada
            </label>
          </div>

          <Card className="bg-orange-50">
            <p className="text-sm font-semibold">Comissao da plataforma: {Number(store.commissionRate) * 100}%</p>
            <p className="mt-1 text-xs text-muted">Somente admin altera a comissao. Pedido minimo atual: {formatMoney(store.minOrderValue)}.</p>
          </Card>

          <Button type="submit">Salvar configuracoes</Button>
        </form>
      </main>
    </AppShell>
  );
}
