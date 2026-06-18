import { orderStatuses } from "@/lib/orders/status-machine";
import type { OrderListFilters } from "@/lib/orders/filters";
import { statusLabels } from "@/components/domain/status-badge";
import { Button } from "@/components/ui/button";

export function MerchantOrderFilters({ filters }: { filters: OrderListFilters }) {
  return (
    <form className="grid gap-2 rounded-lg border border-border bg-white p-3 md:grid-cols-[1fr_180px_160px_auto]">
      <input
        name="q"
        defaultValue={filters.q}
        placeholder="Buscar codigo, cliente ou telefone"
        className="h-10 rounded-lg border border-border px-3 text-sm"
      />
      <select name="status" defaultValue={filters.status ?? ""} className="h-10 rounded-lg border border-border px-3 text-sm">
        <option value="">Todos os status</option>
        {orderStatuses.map((status) => (
          <option key={status} value={status}>
            {statusLabels[status]}
          </option>
        ))}
      </select>
      <select name="date" defaultValue={filters.date} className="h-10 rounded-lg border border-border px-3 text-sm">
        <option value="all">Todos os dias</option>
        <option value="today">Hoje</option>
      </select>
      <Button type="submit" className="h-10">
        Filtrar
      </Button>
    </form>
  );
}
