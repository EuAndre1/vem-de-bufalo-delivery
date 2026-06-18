import { CheckCircle2, Circle } from "lucide-react";
import { deliveryStatusLabels } from "@/components/domain/delivery-status-badge";
import type { DeliveryStatus } from "@/types/domain";

const steps: DeliveryStatus[] = ["ASSIGNED", "ACCEPTED", "PICKED_UP", "ON_ROUTE", "DELIVERED"];

export function DeliveryTimeline({
  currentStatus,
  events = [],
}: {
  currentStatus: DeliveryStatus;
  events?: Array<{ id: string; status: DeliveryStatus; reason?: string | null; createdAt: Date }>;
}) {
  const currentIndex = steps.indexOf(currentStatus);

  return (
    <ol className="space-y-4">
      {steps.map((step, index) => {
        const active = currentIndex >= index || currentStatus === "DELIVERED";
        return (
          <li key={step} className="flex items-center gap-3">
            {active ? (
              <CheckCircle2 className="h-6 w-6 text-success" aria-hidden />
            ) : (
              <Circle className="h-6 w-6 text-muted" aria-hidden />
            )}
            <span className="text-sm font-bold">{deliveryStatusLabels[step]}</span>
          </li>
        );
      })}
      {events
        .filter((event) => event.reason)
        .map((event) => (
          <li key={event.id} className="rounded-lg border border-border bg-orange-50 p-3 text-sm">
            <strong>{deliveryStatusLabels[event.status]}</strong>
            <p className="mt-1 text-muted">{event.reason}</p>
          </li>
        ))}
    </ol>
  );
}
