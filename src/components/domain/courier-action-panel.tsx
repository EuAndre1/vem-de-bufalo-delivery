import { Button } from "@/components/ui/button";
import { transitionDeliveryStatusAction } from "@/server/actions/delivery-actions";
import type { DeliveryStatus, UserRole } from "@/types/domain";
import { canTransitionDeliveryStatus } from "@/lib/delivery/status-machine";

const actionLabels: Record<DeliveryStatus, string> = {
  ASSIGNED: "Atribuir",
  ACCEPTED: "Aceitar entrega",
  PICKED_UP: "Marcar coletado",
  ON_ROUTE: "Marcar em rota",
  DELIVERED: "Marcar entregue",
  CANCELED: "Informar problema",
};

const candidateStatuses: DeliveryStatus[] = ["ACCEPTED", "PICKED_UP", "ON_ROUTE", "DELIVERED", "CANCELED"];

export function CourierActionPanel({
  deliveryId,
  currentStatus,
  actorRole,
}: {
  deliveryId: string;
  currentStatus: DeliveryStatus;
  actorRole: UserRole;
}) {
  const actions = candidateStatuses.filter((nextStatus) =>
    canTransitionDeliveryStatus({ currentStatus, nextStatus, actorRole }),
  );

  if (actions.length === 0) {
    return (
      <section className="rounded-lg border border-border bg-white p-4 text-sm text-muted">
        Nenhuma acao de entrega disponivel.
      </section>
    );
  }

  return (
    <section className="rounded-lg border border-border bg-white p-4">
      <h2 className="font-black">Acoes da entrega</h2>
      <div className="mt-3 grid gap-3">
        {actions.map((nextStatus) => (
          <form key={nextStatus} action={transitionDeliveryStatusAction} className="rounded-lg border border-border p-3">
            <input type="hidden" name="deliveryId" value={deliveryId} />
            <input type="hidden" name="nextStatus" value={nextStatus} />
            {nextStatus === "CANCELED" || actorRole === "ADMIN" ? (
              <div className="mb-3 grid gap-2">
                <select
                  name="reasonCategory"
                  required
                  className="h-10 rounded-lg border border-border bg-white px-3 text-sm"
                >
                  <option value="">Selecione o motivo</option>
                  <option value="Cliente ausente">Cliente ausente</option>
                  <option value="Problema na coleta">Problema na coleta</option>
                  <option value="Intervencao administrativa">Intervencao administrativa</option>
                </select>
                <input
                  name="reasonNote"
                  className="h-10 rounded-lg border border-border px-3 text-sm"
                  placeholder="Detalhe objetivo"
                />
              </div>
            ) : null}
            <Button type="submit" variant={nextStatus === "CANCELED" ? "danger" : "primary"}>
              {actionLabels[nextStatus]}
            </Button>
          </form>
        ))}
      </div>
    </section>
  );
}
