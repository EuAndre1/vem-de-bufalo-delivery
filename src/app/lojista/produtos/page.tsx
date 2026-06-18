import Link from "next/link";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { SafeImage } from "@/components/domain/safe-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { requireCurrentMerchant } from "@/lib/auth/session";
import { formatMoney } from "@/lib/money/format";
import { imagePlaceholders } from "@/lib/media/media";
import { getCurrentMerchantStore } from "@/server/repositories/merchant-repository";

export const dynamic = "force-dynamic";

export default async function MerchantProductsPage() {
  const user = await requireCurrentMerchant();
  const store = await getCurrentMerchantStore(user);
  if (!store) {
    redirect("/delivery");
  }

  return (
    <AppShell>
      <main className="mx-auto max-w-6xl px-4 py-5 md:px-8">
        <PageHeader
          eyebrow="Lojista"
          title="Produtos"
          description="Gerencie precos, disponibilidade, produto 18+ e acesso ao editor de adicionais."
          action={<Link href="/lojista/produtos/novo"><Button>Novo produto</Button></Link>}
        />
        <section className="mt-5 grid gap-3">
          {store.products.length === 0 ? (
            <EmptyState title="Nenhum produto" description="Crie o primeiro item do cardapio." />
          ) : (
            store.products.map((product) => (
              <Card key={product.id}>
                <div className="grid gap-3 md:grid-cols-[96px_1fr_140px_140px_120px] md:items-center">
                  <SafeImage src={product.imageUrl} fallback={imagePlaceholders.product} alt={product.name} className="h-24 rounded-lg bg-cover bg-center ring-1 ring-border" />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-black">{product.name}</h2>
                      <Badge tone={product.isAvailable ? "success" : "warning"}>{product.isAvailable ? "Disponivel" : "Indisponivel"}</Badge>
                      {product.ageRestricted ? <Badge tone="danger">18+</Badge> : null}
                    </div>
                    <p className="mt-1 text-sm text-muted">{product.description ?? "Sem descricao."}</p>
                  </div>
                  <strong>{formatMoney(product.promoPrice ?? product.price)}</strong>
                  <span className="text-sm text-muted">Base {formatMoney(product.price)}</span>
                  <Link className="font-bold text-primary" href={`/lojista/produtos/${product.id}`}>Editar</Link>
                </div>
              </Card>
            ))
          )}
        </section>
      </main>
    </AppShell>
  );
}
