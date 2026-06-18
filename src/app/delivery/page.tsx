import { MapPin, Search, ShoppingBag } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { StoreCard } from "@/components/domain/store-card";
import { Badge } from "@/components/ui/badge";
import { imagePlaceholders } from "@/lib/media/media";
import { getDeliveryHomeData } from "@/server/repositories/public-repository";

export const dynamic = "force-dynamic";

export default async function DeliveryPage() {
  const { cities, categories, stores, banners } = await getDeliveryHomeData();
  const activeCity = cities[0]?.name ?? "Soure";

  return (
    <AppShell>
      <main className="mx-auto max-w-6xl px-4 py-5 md:px-8">
        <header className="sticky top-0 z-20 -mx-4 border-b border-border bg-background/95 px-4 pb-4 pt-2 backdrop-blur md:static md:mx-0 md:border-0 md:bg-transparent md:px-0">
          <div className="flex items-center justify-between">
            <div>
              <p className="flex items-center gap-1 text-xs font-bold uppercase tracking-[0.16em] text-secondary">
                <MapPin className="h-3.5 w-3.5" /> Entregar em
              </p>
              <h1 className="text-2xl font-black">{activeCity}</h1>
            </div>
            <div className="rounded-full bg-primary p-3 text-white">
              <ShoppingBag className="h-5 w-5" aria-hidden />
            </div>
          </div>
          <label
            id="busca"
            className="mt-4 flex items-center gap-2 rounded-lg border border-border bg-white px-3 py-2 shadow-sm"
          >
            <Search className="h-5 w-5 text-muted" aria-hidden />
            <input
              className="w-full bg-transparent text-sm outline-none"
              placeholder="O que você quer pedir hoje?"
            />
          </label>
        </header>

        {banners.length > 0 ? (
          <section className="mt-5 grid gap-3 md:grid-cols-2">
            {banners.map((banner) => (
              <div key={banner.id} className="rounded-lg border border-border bg-white p-4 shadow-sm">
                <span className="text-xs font-bold uppercase text-primary">Destaque</span>
                <strong className="mt-1 block text-lg">{banner.title}</strong>
                {banner.subtitle ? <p className="mt-1 text-sm text-muted">{banner.subtitle}</p> : null}
              </div>
            ))}
          </section>
        ) : null}

        <section className="mt-5 grid gap-3 md:grid-cols-2">
          {cities.map((city) => (
            <button
              key={city.id}
              className="rounded-lg border border-border bg-white p-4 text-left shadow-sm"
            >
              <span className="text-xs font-bold uppercase text-muted">Cidade</span>
              <strong className="mt-1 block text-lg">{city.name}</strong>
            </button>
          ))}
        </section>

        <section className="mt-6 overflow-x-auto">
          <div className="flex gap-2">
            {categories.map((category) => (
              <Badge key={category.id}>{category.name}</Badge>
            ))}
          </div>
        </section>

        <section className="mt-7">
          <div className="mb-3 flex items-end justify-between">
            <div>
              <p className="text-sm font-bold text-primary">Lojas disponíveis</p>
              <h2 className="text-xl font-black">Peça agora ou confira quem abre já já</h2>
            </div>
          </div>
          <div className="grid gap-3 lg:grid-cols-2">
            {stores.map((store) => (
              <StoreCard
                key={store.id}
                store={{
                  slug: store.slug,
                  name: store.name,
                  category: store.publicCategoryName,
                  city: store.city.name,
                  description: store.description ?? "Loja local disponível no Vem de Búfalo.",
                  rating: 4.8,
                  deliveryFeeCents: 500,
                  minOrderValueCents: store.minOrderValue,
                  avgPrepTimeMinutes: store.avgPrepTimeMinutes,
                  isOpen: store.isOpen,
                  imageUrl: store.coverUrl ?? imagePlaceholders.storeCover,
                }}
              />
            ))}
          </div>
        </section>
      </main>
    </AppShell>
  );
}
