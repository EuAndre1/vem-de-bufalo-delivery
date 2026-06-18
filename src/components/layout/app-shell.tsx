import Link from "next/link";
import { Home, ReceiptText, Search, Store, UserRound } from "lucide-react";

const navItems = [
  { href: "/delivery", label: "Início", icon: Home },
  { href: "/delivery#busca", label: "Buscar", icon: Search },
  { href: "/pedido/VDB-1024", label: "Pedidos", icon: ReceiptText },
  { href: "/lojista", label: "Lojista", icon: Store },
  { href: "/admin", label: "Perfil", icon: UserRound },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background pb-20 text-foreground">
      {children}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-white/95 backdrop-blur md:hidden">
        <div className="mx-auto grid max-w-md grid-cols-5">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex min-h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium text-muted"
              >
                <Icon className="h-5 w-5" aria-hidden />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
