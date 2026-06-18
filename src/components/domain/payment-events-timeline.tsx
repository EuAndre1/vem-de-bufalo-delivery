import { PaymentStatusBadge } from "@/components/domain/payment-status-badge";
import { formatMoney } from "@/lib/money/format";
import type { PaymentMethod, PaymentStatus } from "@/types/domain";

type PaymentEvent = {
  id: string;
  type: string;
  fromStatus?: PaymentStatus | null;
  toStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  amount: number;
  notes?: string | null;
  createdAt: Date;
  actor?: { name: string } | null;
};

export function PaymentEventsTimeline({ events }: { events: PaymentEvent[] }) {
  return (
    <section className="rounded-lg border border-border bg-white p-4">
      <h2 className="font-black">Historico financeiro</h2>
      {events.length === 0 ? (
        <p className="mt-2 text-sm text-muted">Nenhum evento financeiro registrado.</p>
      ) : (
        <ol className="mt-3 space-y-3 text-sm">
          {events.map((event) => (
            <li key={event.id} className="rounded-lg border border-border p-3">
              <div className="flex flex-wrap items-center gap-2">
                <strong>{event.type}</strong>
                <PaymentStatusBadge status={event.toStatus} />
              </div>
              <p className="mt-1 text-xs text-muted">
                {event.createdAt.toLocaleString("pt-BR")} - {event.actor?.name ?? "Sistema"} - {formatMoney(event.amount)}
              </p>
              {event.notes ? <p className="mt-1 text-muted">{event.notes}</p> : null}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
