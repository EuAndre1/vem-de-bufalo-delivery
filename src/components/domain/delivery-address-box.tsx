type AddressSnapshot = {
  city?: string;
  neighborhood?: string;
  street?: string;
  number?: string | null;
  reference?: string | null;
} | null;

export function DeliveryAddressBox({
  storeName,
  deliveryAddress,
}: {
  storeName: string;
  deliveryAddress: AddressSnapshot;
}) {
  return (
    <section className="rounded-lg border border-border bg-white p-4">
      <h2 className="font-black">Enderecos</h2>
      <div className="mt-3 grid gap-3 text-sm">
        <div>
          <p className="text-xs font-bold uppercase text-muted">Coleta</p>
          <p className="font-bold">{storeName}</p>
        </div>
        <div>
          <p className="text-xs font-bold uppercase text-muted">Entrega</p>
          <p className="font-bold">
            {deliveryAddress
              ? `${deliveryAddress.street}, ${deliveryAddress.number ?? "s/n"} - ${deliveryAddress.neighborhood ?? ""}`
              : "Endereco nao informado"}
          </p>
          {deliveryAddress?.reference ? <p className="mt-1 text-muted">{deliveryAddress.reference}</p> : null}
        </div>
      </div>
    </section>
  );
}
