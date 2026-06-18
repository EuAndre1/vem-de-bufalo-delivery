export function StoreStatusControl({ status }: { status?: "PENDING" | "ACTIVE" | "SUSPENDED" }) {
  return (
    <label className="grid gap-1 text-sm font-semibold">
      Status
      <select name="status" defaultValue={status ?? "PENDING"} className="rounded-lg border border-border px-3 py-2">
        <option value="PENDING">Pendente</option>
        <option value="ACTIVE">Ativa</option>
        <option value="SUSPENDED">Suspensa</option>
      </select>
    </label>
  );
}
