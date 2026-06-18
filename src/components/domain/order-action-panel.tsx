import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getAllowedOrderActions } from "@/lib/orders/actions";
import type { OrderStatus } from "@/lib/orders/status-machine";
import type { UserRole } from "@/types/domain";
import { transitionOrderStatusAction } from "@/server/actions/order-status-actions";

const reasonOptions = [
  "Item indisponivel",
  "Loja sem capacidade",
  "Cliente solicitou",
  "Ajuste operacional",
  "Intervencao administrativa",
];

export function OrderActionPanel({
  orderId,
  currentStatus,
  actorRole,
}: {
  orderId: string;
  currentStatus: OrderStatus;
  actorRole: UserRole;
}) {
  const actions = getAllowedOrderActions({ currentStatus, actorRole });

  if (actions.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-white p-4 text-sm text-muted">
        Nenhuma acao operacional disponivel para este status.
      </div>
    );
  }

  return (
    <section className="rounded-lg border border-border bg-white p-4">
      <div className="flex items-center gap-2">
        <AlertTriangle className="h-5 w-5 text-primary" aria-hidden />
        <h2 className="font-black">Acoes do pedido</h2>
      </div>
      <div className="mt-3 grid gap-3">
        {actions.map((action) => (
          <form key={action.nextStatus} action={transitionOrderStatusAction} className="rounded-lg border border-border p-3">
            <input type="hidden" name="orderId" value={orderId} />
            <input type="hidden" name="nextStatus" value={action.nextStatus} />
            {action.requiresReason ? (
              <div className="mb-3 grid gap-2 md:grid-cols-[minmax(0,220px)_1fr]">
                <label className="grid gap-1 text-xs font-bold text-muted">
                  Motivo
                  <select
                    name="reasonCategory"
                    required
                    className="h-10 rounded-lg border border-border bg-white px-3 text-sm text-foreground"
                  >
                    <option value="">Selecione</option>
                    {reasonOptions.map((reason) => (
                      <option key={reason} value={reason}>
                        {reason}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="grid gap-1 text-xs font-bold text-muted">
                  Complemento
                  <input
                    name="reasonNote"
                    className="h-10 rounded-lg border border-border px-3 text-sm text-foreground"
                    placeholder="Contexto objetivo da decisao"
                  />
                </label>
              </div>
            ) : null}
            <Button type="submit" variant={action.variant}>
              {action.label}
            </Button>
          </form>
        ))}
      </div>
    </section>
  );
}
