import { Building2, ClipboardList, Map, Users } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { DashboardStatCard } from "@/components/domain/dashboard-stat-card";
import { formatMoney } from "@/lib/money/format";
import { requireCurrentAdmin } from "@/lib/auth/session";
import { getAdminDashboardData } from "@/server/repositories/admin-repository";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  await requireCurrentAdmin();
  const data = await getAdminDashboardData();

  const adminStats = [
    { label: "Pedidos", value: String(data.orderCount), icon: ClipboardList },
    { label: "Lojas", value: String(data.storeCount), icon: Building2 },
    { label: "Usuários", value: String(data.userCount), icon: Users },
    { label: "Bruto", value: formatMoney(data.grossTotalCents), icon: Map },
  ];

  return (
    <AppShell>
      <main className="mx-auto max-w-6xl px-4 py-5 md:px-8">
        <p className="text-sm font-bold text-primary">Administração da plataforma</p>
        <h1 className="text-3xl font-black">Operação Vem de Búfalo</h1>
        <section className="mt-5 grid gap-3 md:grid-cols-4">
          {adminStats.map((stat) => (
            <DashboardStatCard key={stat.label} label={stat.label} value={stat.value} icon={stat.icon} />
          ))}
        </section>
        <section className="mt-6 overflow-hidden rounded-lg border border-border bg-white">
          <div className="border-b border-border p-4">
            <h2 className="font-black">Pedidos recentes</h2>
          </div>
          {data.recentOrders.map((order) => (
            <div key={order.id} className="border-b border-border p-4 text-sm last:border-0">
              <strong>{order.publicCode}</strong> · {order.store.name} · {order.status} ·{" "}
              {formatMoney(order.total)}
            </div>
          ))}
        </section>
      </main>
    </AppShell>
  );
}
