export function ReasonDialog({ name = "reasonNote" }: { name?: string }) {
  return (
    <label className="grid gap-1 text-xs font-bold text-muted">
      Motivo detalhado
      <input
        name={name}
        className="h-10 rounded-lg border border-border px-3 text-sm text-foreground"
        placeholder="Explique a decisao operacional"
      />
    </label>
  );
}
