import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { UserRoleBadge } from "@/components/domain/user-role-badge";
import { UserStatusBadge } from "@/components/domain/user-status-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { requireCurrentAdmin } from "@/lib/auth/session";
import { getPrisma } from "@/lib/db/prisma";
import type { UserRole } from "@/types/domain";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireCurrentAdmin();
  const query = await searchParams;
  const role = typeof query.role === "string" ? query.role : "";
  const q = typeof query.q === "string" ? query.q.trim() : "";
  const users = await getPrisma().user.findMany({
    where: {
      ...(role ? { role: role as UserRole } : {}),
      ...(q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { email: { contains: q, mode: "insensitive" } },
              { phone: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: { storesOwned: true, courier: true, orders: { take: 1 } },
    orderBy: { createdAt: "desc" },
    take: 80,
  });

  return (
    <AppShell>
      <main className="mx-auto max-w-6xl px-4 py-5 md:px-8">
        <PageHeader
          eyebrow="Admin"
          title="Usuarios"
          description="Gerencie papeis, status e vinculos operacionais."
          action={<Link href="/admin/usuarios/novo"><Button>Novo usuario</Button></Link>}
        />
        <form className="mt-4 grid gap-2 rounded-lg border border-border bg-white p-3 md:grid-cols-[1fr_180px_120px]">
          <input name="q" defaultValue={q} placeholder="Buscar nome, email ou telefone" className="rounded-lg border border-border px-3 py-2" />
          <select name="role" defaultValue={role} className="rounded-lg border border-border px-3 py-2">
            <option value="">Todos os papeis</option>
            <option value="CUSTOMER">Cliente</option>
            <option value="MERCHANT_OWNER">Dono</option>
            <option value="MERCHANT_STAFF">Equipe</option>
            <option value="COURIER">Entregador</option>
            <option value="ADMIN">Admin</option>
          </select>
          <Button type="submit">Filtrar</Button>
        </form>
        <section className="mt-5 grid gap-3">
          {users.map((user) => (
            <Card key={user.id}>
              <div className="grid gap-3 md:grid-cols-[1fr_120px_100px_120px] md:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-black">{user.name}</h2>
                    <UserRoleBadge role={user.role} />
                    <UserStatusBadge isActive={user.isActive} />
                  </div>
                  <p className="mt-1 text-sm text-muted">{user.email ?? "sem email"} - {user.phone}</p>
                  <p className="mt-1 text-xs text-muted">
                    Lojas dono: {user.storesOwned.length} - Courier: {user.courier ? user.courier.status : "nao vinculado"}
                  </p>
                </div>
                <span className="text-sm text-muted">Pedidos: {user.orders.length}</span>
                <span className="text-sm text-muted">{user.isPhoneVerified ? "Telefone verificado" : "Telefone pendente"}</span>
                <Link className="font-bold text-primary" href={`/admin/usuarios/${user.id}`}>Editar</Link>
              </div>
            </Card>
          ))}
        </section>
      </main>
    </AppShell>
  );
}
