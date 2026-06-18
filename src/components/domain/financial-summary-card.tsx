import { formatMoney } from "@/lib/money/format";

export function FinancialSummaryCard({
  title,
  grossAmount,
  commissionAmount,
  deliveryAmount,
  netAmount,
  pendingAmount,
}: {
  title: string;
  grossAmount: number;
  commissionAmount: number;
  deliveryAmount: number;
  netAmount: number;
  pendingAmount?: number;
}) {
  return (
    <section className="rounded-lg border border-border bg-white p-4">
      <h2 className="font-black">{title}</h2>
      <dl className="mt-3 grid gap-2 text-sm">
        <Row label="Bruto" value={grossAmount} />
        <Row label="Comissao" value={commissionAmount} />
        <Row label="Entrega" value={deliveryAmount} />
        <Row label="Liquido lojista" value={netAmount} />
        {pendingAmount !== undefined ? <Row label="Pendente" value={pendingAmount} /> : null}
      </dl>
    </section>
  );
}

function Row({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex justify-between gap-3">
      <dt>{label}</dt>
      <dd className="font-bold">{formatMoney(value)}</dd>
    </div>
  );
}
