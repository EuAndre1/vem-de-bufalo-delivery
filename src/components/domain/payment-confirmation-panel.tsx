import { Button } from "@/components/ui/button";
import { PaymentStatusBadge } from "@/components/domain/payment-status-badge";
import { confirmOrderPaymentAction } from "@/server/actions/payment-actions";
import type { PaymentStatus } from "@/types/domain";

export function PaymentConfirmationPanel({
  orderId,
  paymentStatus,
  requireNotes = false,
}: {
  orderId: string;
  paymentStatus: PaymentStatus;
  requireNotes?: boolean;
}) {
  if (paymentStatus === "PAID") {
    return (
      <section className="rounded-lg border border-border bg-white p-4">
        <h2 className="font-black">Confirmacao financeira</h2>
        <div className="mt-2">
          <PaymentStatusBadge status={paymentStatus} />
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-lg border border-border bg-white p-4">
      <h2 className="font-black">Confirmar pagamento</h2>
      <p className="mt-2 text-sm text-muted">A confirmacao e manual e gera historico financeiro e auditoria.</p>
      <form action={confirmOrderPaymentAction} className="mt-3 grid gap-2">
        <input type="hidden" name="orderId" value={orderId} />
        <label className="grid gap-1 text-xs font-bold text-muted">
          Observacao
          <input
            name="notes"
            required={requireNotes}
            className="h-10 rounded-lg border border-border px-3 text-sm text-foreground"
            placeholder="Ex: Pix conferido no extrato"
          />
        </label>
        <Button type="submit">Confirmar pagamento</Button>
      </form>
    </section>
  );
}
