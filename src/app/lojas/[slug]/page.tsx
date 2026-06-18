import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ChevronLeft, Clock, Plus } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { SafeImage } from "@/components/domain/safe-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatMoney } from "@/lib/money/format";
import { imagePlaceholders } from "@/lib/media/media";
import { getStoreOperationalStatus } from "@/lib/stores/schedule";
import { getStoreCatalogBySlug } from "@/server/repositories/public-repository";
import { addCartItemAction } from "@/server/actions/cart-actions";

export const dynamic = "force-dynamic";

export default async function StorePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ cart?: string }>;
}) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const store = await getStoreCatalogBySlug(slug);

  if (!store) {
    notFound();
  }

  const operationalStatus = getStoreOperationalStatus({
    status: store.status,
    manualOpen: store.isOpen,
    schedules: store.schedules,
  });
  const canOrder = operationalStatus.canReceiveOrders;

  return (
    <AppShell>
      <main className="mx-auto max-w-5xl pb-24">
        <SafeImage src={store.coverUrl} fallback={imagePlaceholders.storeCover} alt={`Capa ${store.name}`} className="h-56 bg-cover bg-center md:h-72" />
        <section className="-mt-8 rounded-t-2xl bg-background px-4 py-5 md:rounded-lg md:px-8">
          <Link href="/delivery" className="mb-4 inline-flex items-center gap-1 text-sm font-bold">
            <ChevronLeft className="h-4 w-4" /> Voltar
          </Link>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <Badge tone={canOrder ? "success" : "warning"}>
                {canOrder ? "Aberta agora" : "Indisponivel para pedido"}
              </Badge>
              <h1 className="mt-3 text-3xl font-black">{store.name}</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">{store.description}</p>
            </div>
            <div className="rounded-lg border border-border bg-white p-3 text-sm font-semibold">
              <Clock className="mb-1 h-4 w-4 text-primary" />
              {store.avgPrepTimeMinutes} min
            </div>
          </div>

          {query.cart === "updated" ? (
            <p className="mt-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm font-semibold text-success">
              Item adicionado a sacola.
            </p>
          ) : null}

          {!canOrder ? (
            <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm font-semibold text-warning">
              Esta loja pode ser consultada, mas nao recebe pedido agora.
              <span className="mt-1 block">{operationalStatus.reason}</span>
            </p>
          ) : null}

          <div className="mt-5 grid gap-3 rounded-lg border border-border bg-white p-4 text-sm sm:grid-cols-3">
            <span>Cidade {store.city.name}</span>
            <span>Pedido minimo {formatMoney(store.minOrderValue)}</span>
            <span>{store.category.name}</span>
          </div>

          <h2 className="mt-8 text-xl font-black">Cardapio</h2>
          <div className="mt-3 grid gap-5">
            {store.productCategories.map((category) => (
              <section key={category.id}>
                <h3 className="mb-2 text-sm font-bold uppercase tracking-[0.12em] text-muted">
                  {category.name}
                </h3>
                <div className="grid gap-3">
                  {category.products.map((product) => (
                    <Card key={product.id}>
                      <form action={addCartItemAction} className="grid gap-3">
                        <input type="hidden" name="storeSlug" value={store.slug} />
                        <input type="hidden" name="productId" value={product.id} />
                        <div className="grid gap-3 sm:grid-cols-[120px_1fr_72px]">
                          <SafeImage src={product.imageUrl} fallback={imagePlaceholders.product} alt={product.name} className="h-28 rounded-lg bg-cover bg-center ring-1 ring-border" />
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="text-lg font-black">{product.name}</h4>
                              {product.ageRestricted ? <Badge tone="danger">18+</Badge> : null}
                              {!product.isAvailable ? <Badge tone="warning">Indisponivel</Badge> : null}
                            </div>
                            <p className="mt-1 text-sm text-muted">{product.description}</p>
                            {product.ageRestricted ? (
                              <p className="mt-2 flex items-center gap-1 text-xs font-semibold text-danger">
                                <AlertTriangle className="h-3.5 w-3.5" aria-hidden /> Conferir documento na entrega
                              </p>
                            ) : null}
                            <p className="mt-3 text-lg font-black text-primary">
                              {formatMoney(product.promoPrice ?? product.price)}
                            </p>
                          </div>
                          <label className="grid gap-1 text-xs font-bold text-muted">
                            Qtd
                            <input
                              name="quantity"
                              type="number"
                              min={1}
                              max={20}
                              defaultValue={1}
                              className="w-16 rounded-lg border border-border px-2 py-2 text-center text-sm"
                            />
                          </label>
                        </div>

                        {product.addonGroups.map((group) => (
                          <fieldset key={group.id} className="rounded-lg border border-border p-3">
                            <legend className="px-1 text-xs font-bold uppercase text-muted">{group.name}</legend>
                            <div className="mt-2 grid gap-2">
                              {group.options.map((option) => (
                                <label key={option.id} className="flex items-center justify-between gap-3 text-sm">
                                  <span className="flex items-center gap-2">
                                    <input
                                      type="checkbox"
                                      name="addonOptionId"
                                      value={option.id}
                                      className="h-4 w-4 accent-primary"
                                    />
                                    {option.name}
                                  </span>
                                  <strong>{formatMoney(option.price)}</strong>
                                </label>
                              ))}
                            </div>
                          </fieldset>
                        ))}

                        <label className="grid gap-1 text-sm font-semibold">
                          Observacao
                          <input
                            name="notes"
                            placeholder="Ex: sem cebola"
                            className="rounded-lg border border-border bg-white px-3 py-2"
                          />
                        </label>

                        <Button type="submit" disabled={!canOrder || !product.isAvailable}>
                          <Plus className="h-4 w-4" /> Adicionar a sacola
                        </Button>
                      </form>
                    </Card>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <Link
            href="/checkout"
            className="fixed inset-x-4 bottom-20 z-20 inline-flex items-center justify-center rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white transition hover:bg-primary-dark md:static md:mt-6 md:flex"
          >
            Continuar para checkout
          </Link>
        </section>
      </main>
    </AppShell>
  );
}
