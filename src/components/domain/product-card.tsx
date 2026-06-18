import { AlertTriangle, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatMoney } from "@/lib/money/format";

export function ProductCard({
  product,
}: {
  product: {
    name: string;
    description: string;
    priceCents: number;
    promoPriceCents?: number;
    ageRestricted: boolean;
  };
}) {
  return (
    <Card>
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-black">{product.name}</h3>
            {product.ageRestricted ? <Badge tone="danger">18+</Badge> : null}
          </div>
          <p className="mt-1 text-sm text-muted">{product.description}</p>
          {product.ageRestricted ? (
            <p className="mt-2 flex items-center gap-1 text-xs font-semibold text-danger">
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden /> Conferir documento na entrega
            </p>
          ) : null}
          <p className="mt-3 text-lg font-black text-primary">
            {formatMoney(product.promoPriceCents ?? product.priceCents)}
          </p>
        </div>
        <Button className="shrink-0 px-3" aria-label={`Adicionar ${product.name}`}>
          <Plus className="h-4 w-4" />
        </Button>
      </div>
    </Card>
  );
}
