import { orderStatuses, type OrderStatus } from "@/lib/orders/status-machine";

export type DateFilter = "all" | "today";

export type OrderListFilters = {
  status?: OrderStatus;
  date: DateFilter;
  q: string;
  cityId?: string;
  storeId?: string;
};

export function normalizeOrderFilters(input: {
  status?: string | string[];
  date?: string | string[];
  q?: string | string[];
  cityId?: string | string[];
  storeId?: string | string[];
}): OrderListFilters {
  const status = first(input.status);
  const date = first(input.date);

  return {
    status: status && orderStatuses.includes(status as OrderStatus) ? (status as OrderStatus) : undefined,
    date: date === "today" ? "today" : "all",
    q: (first(input.q) ?? "").trim(),
    cityId: cleanId(first(input.cityId)),
    storeId: cleanId(first(input.storeId)),
  };
}

export function getTodayRange(now = new Date()) {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { start, end };
}

export function matchesOrderFilter(
  order: {
    publicCode: string;
    customerName?: string | null;
    status: OrderStatus;
    createdAt: Date;
    cityId?: string | null;
    storeId?: string | null;
  },
  filters: OrderListFilters,
  now = new Date(),
) {
  if (filters.status && order.status !== filters.status) {
    return false;
  }

  if (filters.cityId && order.cityId !== filters.cityId) {
    return false;
  }

  if (filters.storeId && order.storeId !== filters.storeId) {
    return false;
  }

  if (filters.date === "today") {
    const { start, end } = getTodayRange(now);
    if (order.createdAt < start || order.createdAt >= end) {
      return false;
    }
  }

  const q = filters.q.toLowerCase();
  if (!q) {
    return true;
  }

  return (
    order.publicCode.toLowerCase().includes(q) ||
    (order.customerName?.toLowerCase().includes(q) ?? false)
  );
}

function first(value?: string | string[]) {
  return Array.isArray(value) ? value[0] : value;
}

function cleanId(value?: string) {
  const normalized = value?.trim();
  return normalized && normalized !== "all" ? normalized : undefined;
}
