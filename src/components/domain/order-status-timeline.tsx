import { CheckCircle2, Circle } from "lucide-react";
import type { OrderStatus } from "@/lib/orders/status-machine";
import { statusLabels } from "@/components/domain/status-badge";

const visibleSteps: OrderStatus[] = [
  "SENT_TO_STORE",
  "ACCEPTED",
  "PREPARING",
  "READY",
  "DISPATCHED",
  "DELIVERED",
];

export function OrderStatusTimeline({
  currentStatus,
  events = [],
}: {
  currentStatus: OrderStatus;
  events?: Array<{ id: string; status: OrderStatus; reason?: string | null; createdAt: Date }>;
}) {
  const currentIndex = visibleSteps.indexOf(currentStatus);

  return (
    <ol className="space-y-4">
      {visibleSteps.map((step, index) => {
        const active = currentIndex >= index;
        return (
          <li key={step} className="flex items-center gap-3">
            {active ? (
              <CheckCircle2 className="h-6 w-6 text-success" aria-hidden />
            ) : (
              <Circle className="h-6 w-6 text-muted" aria-hidden />
            )}
            <span className="text-sm font-bold">{statusLabels[step]}</span>
          </li>
        );
      })}
      {events
        .filter((event) => event.reason)
        .map((event) => (
          <li key={event.id} className="rounded-lg border border-border bg-orange-50 p-3 text-sm">
            <strong>{statusLabels[event.status]}</strong>
            <p className="mt-1 text-muted">{event.reason}</p>
          </li>
        ))}
    </ol>
  );
}
