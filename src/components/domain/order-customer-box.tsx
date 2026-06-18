export function OrderCustomerBox({
  name,
  phone,
  note,
}: {
  name: string;
  phone: string;
  note?: string | null;
}) {
  return (
    <section className="rounded-lg border border-border bg-white p-4">
      <h2 className="font-black">Cliente</h2>
      <p className="mt-2 text-sm font-bold">{name}</p>
      <p className="text-sm text-muted">{phone}</p>
      {note ? <p className="mt-3 rounded-lg bg-orange-50 p-3 text-sm text-foreground">{note}</p> : null}
    </section>
  );
}
