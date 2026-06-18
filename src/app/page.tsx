import Link from "next/link";
import { ArrowRight, MapPin, ShieldCheck, Smartphone, Store } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";

const highlights = [
  { label: "Soure e Salvaterra", icon: MapPin },
  { label: "Pix, dinheiro e cartão na entrega", icon: Smartphone },
  { label: "Lojistas locais com painel próprio", icon: Store },
  { label: "Controle de maioridade para bebidas", icon: ShieldCheck },
];

export default function Home() {
  return (
    <AppShell>
      <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-5 md:px-8">
        <header className="flex items-center justify-between gap-4">
          <Link href="/" className="text-lg font-black tracking-tight text-primary">
            Vem de Búfalo
          </Link>
          <nav className="hidden items-center gap-2 md:flex">
            <Link className="px-3 py-2 text-sm font-semibold" href="/delivery">
              Delivery
            </Link>
            <Link className="px-3 py-2 text-sm font-semibold" href="/lojista">
              Lojista
            </Link>
            <Link className="px-3 py-2 text-sm font-semibold" href="/admin">
              Admin
            </Link>
          </nav>
        </header>

        <section className="grid flex-1 items-center gap-8 py-10 md:grid-cols-[1.05fr_0.95fr] md:py-14">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-secondary">
              Marketplace local de delivery
            </p>
            <h1 className="mt-4 max-w-3xl text-4xl font-black leading-tight text-foreground md:text-6xl">
              Compre dos negócios de Soure e Salvaterra em poucos toques.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-muted md:text-lg">
              Uma PWA mobile-first para delivery, retirada e atendimento local,
              preparada para cliente, lojista, administrador e entregador.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link href="/delivery">
                <Button className="w-full sm:w-auto">
                  Abrir delivery <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/lojista">
                <Button variant="ghost" className="w-full sm:w-auto">
                  Ver painel lojista
                </Button>
              </Link>
            </div>
          </div>

          <div
            className="min-h-[390px] rounded-lg bg-cover bg-center p-4 shadow-xl"
            style={{
              backgroundImage:
                "linear-gradient(180deg, rgba(31,41,55,0.08), rgba(31,41,55,0.68)), url(https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=1200&q=80)",
            }}
          >
            <div className="flex h-full flex-col justify-end">
              <div className="rounded-lg bg-white/95 p-4 shadow-lg backdrop-blur">
                <p className="text-sm font-bold text-primary">Pedido em preparo</p>
                <h2 className="mt-1 text-2xl font-black">Búfalo clássico + combo praia</h2>
                <p className="mt-2 text-sm text-muted">
                  Enviado para a loja, com Pix manual e alerta de documento quando houver bebida.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-3 pb-10 sm:grid-cols-2 lg:grid-cols-4">
          {highlights.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="rounded-lg border border-border bg-white p-4">
                <Icon className="h-5 w-5 text-primary" aria-hidden />
                <p className="mt-3 text-sm font-bold">{item.label}</p>
              </div>
            );
          })}
        </section>
      </main>
    </AppShell>
  );
}
