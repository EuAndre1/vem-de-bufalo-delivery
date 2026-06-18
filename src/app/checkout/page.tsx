import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert, Trash2 } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { formatMoney } from "@/lib/money/format";
import { requireCurrentUser } from "@/lib/auth/session";
import { getPrisma } from "@/lib/db/prisma";
import { getStoreOperationalStatus } from "@/lib/stores/schedule";
import { createCheckoutOrderAction } from "@/server/actions/checkout-actions";
import { clearCartAction } from "@/server/actions/cart-actions";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const user = await requireCurrentUser();

  if (user.role !== "CUSTOMER") {
    redirect("/delivery");
  }

  const prisma = getPrisma();
  const [cart, customer] = await Promise.all([
    prisma.cart.findFirst({
      where: { userId: user.id },
      include: {
        store: { include: { schedules: true, city: true } },
        items: {
          include: {
            product: true,
            addons: { include: { addonOption: true } },
          },
        },
      },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.user.findUnique({
      where: { id: user.id },
      include: { addresses: { include: { neighborhood: true, city: true }, take: 1 } },
    }),
  ]);

  if (!customer) {
    redirect("/delivery");
  }

  if (!cart || cart.items.length === 0) {
    return (
      <AppShell>
        <main className="mx-auto max-w-3xl px-4 py-5 md:px-8">
          <EmptyState
            title="Sua sacola esta vazia"
            description="Escolha uma loja e adicione produtos antes de fechar o pedido."
            action={<Link href="/delivery">Ver lojas</Link>}
          />
        </main>
      </AppShell>
    );
  }

  const address = customer.addresses[0];
  const deliveryFeeCents = address?.neighborhood?.deliveryBaseFee ?? 0;
  const minOrderExtraCents = address?.neighborhood?.minOrderExtra ?? 0;
  const subtotalCents = cart.items.reduce((sum, item) => {
    const unitPrice = item.product.promoPrice ?? item.product.price;
    const addonTotal = item.addons.reduce((addonSum, addon) => addonSum + addon.addonOption.price, 0);
    return sum + (unitPrice + addonTotal) * item.quantity;
  }, 0);
  const totalCents = subtotalCents + deliveryFeeCents;
  const hasAgeRestrictedItem = cart.items.some((item) => item.product.ageRestricted);
  const operational = getStoreOperationalStatus({
    status: cart.store.status,
    manualOpen: cart.store.isOpen,
    schedules: cart.store.schedules,
  });

  return (
    <AppShell>
      <main className="mx-auto max-w-3xl px-4 py-5 md:px-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-3xl font-black">Checkout</h1>
          <p className="mt-2 text-sm text-muted">
            Pedido de {cart.store.name}. O servidor recalcula tudo antes de gravar.
          </p>
          {!operational.canReceiveOrders ? (
            <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm font-bold text-warning">
              {operational.reason}
            </p>
          ) : null}
          {!cart.store.city.isActive || address?.neighborhood?.isActive === false || address?.city.isActive === false ? (
            <p className="mt-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-bold text-danger">
              Cidade ou bairro indisponivel para novos pedidos.
            </p>
          ) : null}
          </div>
          <form action={clearCartAction}>
            <Button type="submit" variant="ghost">
              <Trash2 className="h-4 w-4" /> Limpar
            </Button>
          </form>
        </div>

        <form action={createCheckoutOrderAction} className="mt-5 grid gap-3">
          <input type="hidden" name="orderType" value="DELIVERY" />

          <div className="rounded-lg border border-border bg-white p-4">
            <h2 className="font-black">Entrega</h2>
            <p className="mt-2 text-sm text-muted">
              {address
                ? `${address.street}, ${address.number ?? "s/n"} - ${address.reference ?? ""}`
                : "Nenhum endereco cadastrado."}
            </p>
          </div>

          <div className="rounded-lg border border-border bg-white p-4">
            <h2 className="font-black">Itens</h2>
            <div className="mt-3 grid gap-3 text-sm">
              {cart.items.map((item) => (
                <div key={item.id} className="border-b border-border pb-3 last:border-0 last:pb-0">
                  <div className="flex justify-between gap-3">
                    <span>
                      {item.quantity}x {item.product.name}
                    </span>
                    <strong>{formatMoney((item.product.promoPrice ?? item.product.price) * item.quantity)}</strong>
                  </div>
                  {item.addons.map((addon) => (
                    <div key={addon.id} className="mt-1 flex justify-between gap-3 text-muted">
                      <span>{addon.addonOption.name}</span>
                      <strong>{formatMoney(addon.addonOption.price * item.quantity)}</strong>
                    </div>
                  ))}
                  {item.notes ? <p className="mt-1 text-xs text-muted">Obs: {item.notes}</p> : null}
                </div>
              ))}
            </div>
          </div>

          <label className="grid gap-1 text-sm font-semibold">
            Cupom
            <input
              name="couponCode"
              placeholder="MARAJO10"
              className="rounded-lg border border-border bg-white px-3 py-2"
            />
          </label>

          <section className="rounded-lg border border-border bg-white p-4">
            <h2 className="font-black">Pagamento</h2>
            <div className="mt-3 grid gap-2 text-sm">
              {cart.store.acceptsPixManual ? (
                <label className="flex items-start gap-3 rounded-lg border border-border p-3">
                  <input type="radio" name="paymentMethod" value="PIX_MANUAL" defaultChecked className="mt-1 accent-primary" />
                  <span>
                    <strong>Pix manual</strong>
                    <span className="block text-muted">Envie o comprovante e aguarde confirmacao.</span>
                  </span>
                </label>
              ) : null}
              {cart.store.acceptsCash ? (
                <label className="grid gap-2 rounded-lg border border-border p-3">
                  <span className="flex items-start gap-3">
                    <input type="radio" name="paymentMethod" value="CASH" className="mt-1 accent-primary" />
                    <span>
                      <strong>Dinheiro na entrega</strong>
                      <span className="block text-muted">Informe troco se precisar.</span>
                    </span>
                  </span>
                  <input
                    name="changeFor"
                    inputMode="decimal"
                    placeholder="Troco para quanto? Ex: 100"
                    className="h-10 rounded-lg border border-border px-3"
                  />
                </label>
              ) : null}
              {cart.store.acceptsCardOnDelivery ? (
                <label className="flex items-start gap-3 rounded-lg border border-border p-3">
                  <input type="radio" name="paymentMethod" value="CARD_ON_DELIVERY" className="mt-1 accent-primary" />
                  <span>
                    <strong>Cartao na entrega</strong>
                    <span className="block text-muted">Nenhum dado de cartao e coletado pelo app.</span>
                  </span>
                </label>
              ) : null}
            </div>
          </section>

          {hasAgeRestrictedItem ? (
            <label className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm">
              <input name="ageConfirmed" type="checkbox" className="mt-1 h-5 w-5 accent-primary" />
              <span>
                <strong className="flex items-center gap-1 text-danger">
                  <ShieldAlert className="h-4 w-4" /> Tenho 18 anos ou mais
                </strong>
                Este pedido contem produto restrito e exige conferencia de documento na entrega.
              </span>
            </label>
          ) : null}

          <section className="rounded-lg border border-border bg-white p-4">
            <h2 className="font-black">Resumo estimado</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt>Subtotal</dt>
                <dd>{formatMoney(subtotalCents)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Entrega</dt>
                <dd>{formatMoney(deliveryFeeCents)}</dd>
              </div>
              {minOrderExtraCents > 0 ? (
                <div className="flex justify-between text-muted">
                  <dt>Pedido minimo adicional do bairro</dt>
                  <dd>{formatMoney(minOrderExtraCents)}</dd>
                </div>
              ) : null}
              <div className="flex justify-between border-t border-border pt-2 text-lg font-black">
                <dt>Total antes de cupom</dt>
                <dd>{formatMoney(totalCents)}</dd>
              </div>
            </dl>
          </section>

          <Button type="submit" className="w-full">
            Enviar pedido para a loja
          </Button>
        </form>
      </main>
    </AppShell>
  );
}
