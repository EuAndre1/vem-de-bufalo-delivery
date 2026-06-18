import { Button } from "@/components/ui/button";
import { assignCourierToOrderAction } from "@/server/actions/delivery-actions";
import type { OrderStatus } from "@/lib/orders/status-machine";
import type { OrderType } from "@/types/domain";

export function CourierAssignmentPanel({
  orderId,
  orderStatus,
  orderType,
  hasActiveDelivery,
  couriers,
}: {
  orderId: string;
  orderStatus: OrderStatus;
  orderType: OrderType;
  hasActiveDelivery: boolean;
  couriers: Array<{ id: string; user: { name: string }; status: string; vehicleType?: string | null }>;
}) {
  const canAssign =
    orderType === "DELIVERY" &&
    ["ACCEPTED", "PREPARING", "READY", "DISPATCHED"].includes(orderStatus) &&
    !hasActiveDelivery;

  return (
    <section className="rounded-lg border border-border bg-white p-4">
      <h2 className="font-black">Entregador</h2>
      {hasActiveDelivery ? (
        <p className="mt-2 text-sm text-muted">Este pedido ja possui entrega ativa.</p>
      ) : !canAssign ? (
        <p className="mt-2 text-sm text-muted">Pedido ainda nao esta em estado compativel para atribuicao.</p>
      ) : (
        <form action={assignCourierToOrderAction} className="mt-3 grid gap-3">
          <input type="hidden" name="orderId" value={orderId} />
          <label className="grid gap-1 text-xs font-bold text-muted">
            Entregador ativo
            <select name="courierId" required className="h-10 rounded-lg border border-border bg-white px-3 text-sm text-foreground">
              <option value="">Selecione</option>
              {couriers.map((courier) => (
                <option key={courier.id} value={courier.id}>
                  {courier.user.name}
                  {courier.vehicleType ? ` - ${courier.vehicleType}` : ""}
                </option>
              ))}
            </select>
          </label>
          <input type="hidden" name="reasonCategory" value="Atribuicao manual" />
          <input
            name="reasonNote"
            className="h-10 rounded-lg border border-border px-3 text-sm"
            placeholder="Observacao opcional"
          />
          <Button type="submit">Atribuir entregador</Button>
        </form>
      )}
    </section>
  );
}
