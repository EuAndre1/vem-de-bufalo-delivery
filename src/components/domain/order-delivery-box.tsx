import type { OrderType, PaymentMethod, PaymentStatus } from "@/types/domain";

type AddressSnapshot = {
  city?: string;
  neighborhood?: string;
  street?: string;
  number?: string | null;
  reference?: string | null;
} | null;

export function OrderDeliveryBox({
  type,
  addressSnapshot,
  paymentMethod,
  paymentStatus,
}: {
  type: OrderType;
  addressSnapshot: AddressSnapshot;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
}) {
  return (
    <section className="rounded-lg border border-border bg-white p-4">
      <h2 className="font-black">Entrega e pagamento</h2>
      <p className="mt-2 text-sm text-muted">
        {type === "PICKUP"
          ? "Retirada no local"
          : addressSnapshot
            ? `${addressSnapshot.street}, ${addressSnapshot.number ?? "s/n"} - ${addressSnapshot.neighborhood ?? ""}`
            : "Endereco nao informado"}
      </p>
      {addressSnapshot?.reference ? <p className="mt-1 text-xs text-muted">{addressSnapshot.reference}</p> : null}
      <p className="mt-3 text-sm font-bold">
        {paymentMethod} - {paymentStatus}
      </p>
    </section>
  );
}
