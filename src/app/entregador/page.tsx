import { Bike, CheckCircle2, Clock } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { CourierDeliveryCard } from "@/components/domain/courier-delivery-card";
import { DashboardStatCard } from "@/components/domain/dashboard-stat-card";
import { EmptyState } from "@/components/ui/empty-state";
import { requireCurrentCourier } from "@/lib/auth/session";
import { getCourierDeliveries } from "@/server/repositories/courier-repository";

export const dynamic = "force-dynamic";

export default async function CourierPage() {
  const user = await requireCurrentCourier();
  const deliveries = await getCourierDeliveries(user);
  const activeDeliveries = deliveries.filter((delivery) => delivery.status !== "DELIVERED" && delivery.status !== "CANCELED");
  const completedDeliveries = deliveries.filter((delivery) => delivery.status === "DELIVERED");

  return (
    <AppShell>
      <main className="mx-auto max-w-4xl px-4 py-5 md:px-8">
        <p className="text-sm font-bold text-primary">Entregador</p>
        <h1 className="text-3xl font-black">Minhas entregas</h1>

        <section className="mt-5 grid gap-3 sm:grid-cols-3">
          <DashboardStatCard label="Ativas" value={String(activeDeliveries.length)} icon={Bike} />
          <DashboardStatCard label="Concluidas" value={String(completedDeliveries.length)} icon={CheckCircle2} />
          <DashboardStatCard label="Total atribuido" value={String(deliveries.length)} icon={Clock} />
        </section>

        <section className="mt-6">
          <h2 className="text-xl font-black">Entregas ativas</h2>
          <div className="mt-3 grid gap-3">
            {activeDeliveries.length === 0 ? (
              <EmptyState title="Nenhuma entrega ativa" description="Quando uma entrega for atribuida, ela aparecera aqui." />
            ) : (
              activeDeliveries.map((delivery) => <CourierDeliveryCard key={delivery.id} delivery={delivery} />)
            )}
          </div>
        </section>

        <section className="mt-6">
          <h2 className="text-xl font-black">Concluidas recentes</h2>
          <div className="mt-3 grid gap-3">
            {completedDeliveries.length === 0 ? (
              <EmptyState title="Nenhuma entrega concluida" description="As entregas entregues ficarao listadas aqui." />
            ) : (
              completedDeliveries.slice(0, 5).map((delivery) => <CourierDeliveryCard key={delivery.id} delivery={delivery} />)
            )}
          </div>
        </section>
      </main>
    </AppShell>
  );
}
