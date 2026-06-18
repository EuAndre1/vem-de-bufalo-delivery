import { orderStatuses } from "@/lib/orders/status-machine";
import type { OrderListFilters } from "@/lib/orders/filters";
import { statusLabels } from "@/components/domain/status-badge";
import { Button } from "@/components/ui/button";

export function AdminOrderFilters({
  filters,
  cities,
  stores,
}: {
  filters: OrderListFilters;
  cities: Array<{ id: string; name: string }>;
  stores: Array<{ id: string; name: string }>;
}) {
  return (
    <form className="grid gap-2 rounded-lg border border-border bg-white p-3 md:grid-cols-[1fr_160px_150px_150px_150px_auto]">
      <input
        name="q"
        defaultValue={filters.q}
        placeholder="Buscar pedido, cliente ou loja"
        className="h-10 rounded-lg border border-border px-3 text-sm"
      />
      <select name="status" defaultValue={filters.status ?? ""} className="h-10 rounded-lg border border-border px-3 text-sm">
        <option value="">Status</option>
        {orderStatuses.map((status) => (
          <option key={status} value={status}>
            {statusLabels[status]}
          </option>
        ))}
      </select>
      <select name="cityId" defaultValue={filters.cityId ?? "all"} className="h-10 rounded-lg border border-border px-3 text-sm">
        <option value="all">Cidade</option>
        {cities.map((city) => (
          <option key={city.id} value={city.id}>
            {city.name}
          </option>
        ))}
      </select>
      <select name="storeId" defaultValue={filters.storeId ?? "all"} className="h-10 rounded-lg border border-border px-3 text-sm">
        <option value="all">Loja</option>
        {stores.map((store) => (
          <option key={store.id} value={store.id}>
            {store.name}
          </option>
        ))}
      </select>
      <select name="date" defaultValue={filters.date} className="h-10 rounded-lg border border-border px-3 text-sm">
        <option value="all">Periodo</option>
        <option value="today">Hoje</option>
      </select>
      <Button type="submit" className="h-10">
        Filtrar
      </Button>
    </form>
  );
}
