import { formatMoney } from "@/lib/money/format";

type OrderItemSummary = {
  id: string;
  nameSnapshot: string;
  quantity: number;
  total: number;
  notes?: string | null;
  addons: Array<{
    id: string;
    addonGroupNameSnapshot: string;
    optionNameSnapshot: string;
    price: number;
    quantity: number;
  }>;
};

export function OrderItemsSummary({ items }: { items: OrderItemSummary[] }) {
  return (
    <section className="rounded-lg border border-border bg-white p-4">
      <h2 className="font-black">Itens</h2>
      <div className="mt-3 grid gap-3 text-sm">
        {items.map((item) => (
          <div key={item.id} className="border-b border-border pb-3 last:border-0 last:pb-0">
            <div className="flex justify-between gap-3">
              <span>
                {item.quantity}x {item.nameSnapshot}
              </span>
              <strong>{formatMoney(item.total)}</strong>
            </div>
            {item.addons.map((addon) => (
              <div key={addon.id} className="mt-1 flex justify-between gap-3 text-muted">
                <span>
                  {addon.addonGroupNameSnapshot}: {addon.optionNameSnapshot}
                </span>
                <strong>{formatMoney(addon.price * addon.quantity)}</strong>
              </div>
            ))}
            {item.notes ? <p className="mt-1 text-xs text-muted">Obs: {item.notes}</p> : null}
          </div>
        ))}
      </div>
    </section>
  );
}
