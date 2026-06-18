import { Button } from "@/components/ui/button";
import { PaymentMethodBadge, paymentMethodLabels } from "@/components/domain/payment-method-badge";
import { PaymentStatusBadge } from "@/components/domain/payment-status-badge";
import { formatMoney } from "@/lib/money/format";
import { registerPixReceiptAction } from "@/server/actions/payment-actions";
import type { PaymentMethod, PaymentStatus } from "@/types/domain";

export function PaymentInstructionsBox({
  orderId,
  method,
  status,
  total,
  pixKey,
  changeFor,
  canRegisterReceipt = false,
}: {
  orderId: string;
  method: PaymentMethod;
  status: PaymentStatus;
  total: number;
  pixKey?: string | null;
  changeFor?: number | null;
  canRegisterReceipt?: boolean;
}) {
  return (
    <section className="rounded-lg border border-border bg-white p-4">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="font-black">Pagamento</h2>
        <PaymentMethodBadge method={method} />
        <PaymentStatusBadge status={status} />
      </div>
      <p className="mt-3 text-sm text-muted">{paymentCopy(method, pixKey, changeFor)}</p>
      <p className="mt-2 text-sm font-bold">Total: {formatMoney(total)}</p>
      {method === "PIX_MANUAL" && pixKey ? (
        <p className="mt-2 rounded-lg bg-orange-50 p-3 text-sm">
          Chave Pix: <strong>{pixKey}</strong>
        </p>
      ) : null}
      {canRegisterReceipt && method === "PIX_MANUAL" && status !== "PAID" ? (
        <form action={registerPixReceiptAction} className="mt-3 grid gap-2">
          <input type="hidden" name="orderId" value={orderId} />
          <label className="grid gap-1 text-xs font-bold text-muted">
            Referencia do comprovante
            <input
              name="referenceText"
              required
              className="h-10 rounded-lg border border-border px-3 text-sm text-foreground"
              placeholder="Ex: Pix enviado as 19h42 pelo banco X"
            />
          </label>
          <Button type="submit">Informar comprovante</Button>
        </form>
      ) : null}
    </section>
  );
}

function paymentCopy(method: PaymentMethod, pixKey?: string | null, changeFor?: number | null) {
  if (method === "PIX_MANUAL") {
    return pixKey
      ? "Faça o Pix manual e informe uma referencia do comprovante. A loja ou o admin confirmara o pagamento."
      : "Faça o Pix conforme orientacao da loja. A confirmacao e manual.";
  }

  if (method === "CASH") {
    return changeFor ? `Pagamento em dinheiro na entrega. Troco para ${formatMoney(changeFor)}.` : "Pagamento em dinheiro na entrega.";
  }

  if (method === "CARD_ON_DELIVERY") {
    return "Pagamento no cartao na entrega. Nenhum dado de cartao e coletado pelo app.";
  }

  return paymentMethodLabels[method];
}
