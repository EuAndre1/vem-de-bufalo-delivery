import { deliveryStatusLabels } from "@/components/domain/delivery-status-badge";
import type { DeliveryStatus } from "@/types/domain";

type DeliveryEvent = {
  id: string;
  status: DeliveryStatus;
  reason?: string | null;
  createdAt: Date;
  actor?: { name: string } | null;
};

type AuditLog = {
  id: string;
  action: string;
  actor?: { name: string } | null;
  metadata?: unknown;
  createdAt: Date;
};

export function DeliveryAuditTimeline({
  events,
  auditLogs = [],
}: {
  events: DeliveryEvent[];
  auditLogs?: AuditLog[];
}) {
  return (
    <section className="rounded-lg border border-border bg-white p-4">
      <h2 className="font-black">Historico da entrega</h2>
      <ol className="mt-3 space-y-3 text-sm">
        {events.map((event) => (
          <li key={event.id} className="rounded-lg border border-border p-3">
            <div className="font-bold">{deliveryStatusLabels[event.status]}</div>
            <div className="text-xs text-muted">
              {event.createdAt.toLocaleString("pt-BR")} - {event.actor?.name ?? "Sistema"}
            </div>
            {event.reason ? <p className="mt-1 text-muted">{event.reason}</p> : null}
          </li>
        ))}
      </ol>
      {auditLogs.length > 0 ? (
        <>
          <h3 className="mt-5 text-sm font-black">AuditLog da entrega</h3>
          <ol className="mt-3 space-y-3 text-sm">
            {auditLogs.map((log) => (
              <li key={log.id} className="rounded-lg border border-border p-3">
                <div className="font-bold">{log.action}</div>
                <div className="text-xs text-muted">
                  {log.createdAt.toLocaleString("pt-BR")} - {log.actor?.name ?? "Sistema"}
                </div>
                <pre className="mt-2 overflow-auto rounded-lg bg-orange-50 p-2 text-xs">
                  {JSON.stringify(log.metadata, null, 2)}
                </pre>
              </li>
            ))}
          </ol>
        </>
      ) : null}
    </section>
  );
}
