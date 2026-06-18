import { formatMoney } from "@/lib/money/format";

export function OrderFinancialSummary({
  subtotal,
  deliveryFee,
  serviceFee,
  discount,
  total,
}: {
  subtotal: number;
  deliveryFee: number;
  serviceFee: number;
  discount: number;
  total: number;
}) {
  return (
    <section className="rounded-lg border border-border bg-white p-4">
      <h2 className="font-black">Resumo financeiro</h2>
      <dl className="mt-3 space-y-2 text-sm">
        <Row label="Subtotal" value={formatMoney(subtotal)} />
        <Row label="Entrega" value={formatMoney(deliveryFee)} />
        {serviceFee > 0 ? <Row label="Taxa de servico" value={formatMoney(serviceFee)} /> : null}
        <Row label="Desconto" value={formatMoney(discount)} />
        <div className="flex justify-between border-t border-border pt-2 text-lg font-black">
          <dt>Total</dt>
          <dd>{formatMoney(total)}</dd>
        </div>
      </dl>
    </section>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt>{label}</dt>
      <dd className="font-bold">{value}</dd>
    </div>
  );
}
