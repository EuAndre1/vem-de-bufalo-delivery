import Link from "next/link";
import { Clock, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { SafeImage } from "@/components/domain/safe-image";
import { formatMoney } from "@/lib/money/format";
import { imagePlaceholders } from "@/lib/media/media";

type StoreCardProps = {
  store: {
    slug: string;
    name: string;
    category: string;
    city: string;
    description: string;
    rating: number;
    deliveryFeeCents: number;
    minOrderValueCents: number;
    avgPrepTimeMinutes: number;
    isOpen: boolean;
    imageUrl: string;
  };
};

export function StoreCard({ store }: StoreCardProps) {
  return (
    <Link
      href={`/lojas/${store.slug}`}
      className="grid min-w-0 grid-cols-[88px_1fr] gap-3 rounded-lg border border-border bg-white p-3 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:grid-cols-[104px_1fr]"
    >
      <SafeImage src={store.imageUrl} fallback={imagePlaceholders.storeCover} alt={store.name} className="h-24 rounded-lg bg-cover bg-center sm:h-28" />
      <div className="min-w-0">
        <div className="mb-2 flex items-center gap-2">
          <Badge tone={store.isOpen ? "success" : "warning"}>
            {store.isOpen ? "Aberta" : "Fechada"}
          </Badge>
          <span className="truncate text-xs font-medium text-muted">
            {store.category} em {store.city}
          </span>
        </div>
        <h3 className="truncate text-base font-bold">{store.name}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-muted">{store.description}</p>
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium leading-5 text-muted">
          <span className="inline-flex items-center gap-1">
            <Star className="h-3.5 w-3.5 fill-accent text-accent" aria-hidden /> {store.rating}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" aria-hidden /> {store.avgPrepTimeMinutes} min
          </span>
          <span>Entrega {formatMoney(store.deliveryFeeCents)}</span>
          <span>Mín. {formatMoney(store.minOrderValueCents)}</span>
        </div>
      </div>
    </Link>
  );
}
