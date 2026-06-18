import { PackageCheck, Power, ReceiptText, Timer } from "lucide-react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { DashboardStatCard } from "@/components/domain/dashboard-stat-card";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/money/format";
import { requireCurrentMerchant } from "@/lib/auth/session";
import { getCurrentMerchantStore } from "@/server/repositories/merchant-repository";

export const dynamic = "force-dynamic";

export default async function MerchantPage() {
  const user = await requireCurrentMerchant();
  const store = await getCurrentMerchantStore(user);

  if (!store) {
    redirect("/delivery");
  }

  const pendingOrders = store.orders.filter((order) => order.status === "SENT_TO_STORE").length;
  const preparingOrders = store.orders.filter((order) => order.status === "PREPARING").length;
  const unavailableProducts = store.products.filter((product) => !product.isAvailable).length;
  const grossCents = store.orders.reduce((total, order) => total + order.total, 0);
  const merchantStats = [
    { label: "Pedidos pendentes", value: String(pendingOrders), icon: ReceiptText },
    { label: "Em preparo", value: String(preparingOrders), icon: Timer },
    { label: "Produtos pausados", value: String(unavailableProducts), icon: PackageCheck },
    { label: "Faturamento bruto", value: formatMoney(grossCents), icon: ReceiptText },
  ];

  return (
    <AppShell>
      <main className="mx-auto max-w-6xl px-4 py-5 md:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-primary">Painel do estabelecimento</p>
            <h1 className="text-3xl font-black">{store.name}</h1>
          </div>
          <Button variant={store.isOpen ? "secondary" : "ghost"}>
            <Power className="h-4 w-4" /> {store.isOpen ? "Loja aberta" : "Loja fechada"}
          </Button>
        </div>
        <section className="mt-5 grid gap-3 md:grid-cols-4">
          {merchantStats.map((stat) => (
            <DashboardStatCard key={stat.label} label={stat.label} value={stat.value} icon={stat.icon} />
          ))}
        </section>
        <section className="mt-6 rounded-lg border border-border bg-white p-4">
          <h2 className="text-xl font-black">Pedidos da loja</h2>
          <div className="mt-3 grid gap-2">
            {store.orders.map((order) => (
              <div key={order.id} className="rounded-lg border border-border p-3 text-sm">
                <strong>{order.publicCode}</strong> · {order.status} · {formatMoney(order.total)}
              </div>
            ))}
          </div>
        </section>
      </main>
    </AppShell>
  );
}
