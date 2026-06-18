import Link from "next/link";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { AuditInfoBox } from "@/components/domain/audit-info-box";
import { UserRoleBadge } from "@/components/domain/user-role-badge";
import { UserStatusBadge } from "@/components/domain/user-status-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { requireCurrentAdmin } from "@/lib/auth/session";
import { getPrisma } from "@/lib/db/prisma";
import {
  adminUpdateUserAction,
  adminUpsertCourierAction,
  adminUpsertStoreMemberAction,
} from "@/server/actions/admin-governance-actions";

export const dynamic = "force-dynamic";

export default async function AdminUserDetailPage({ params }: { params: Promise<{ userId: string }> }) {
  await requireCurrentAdmin();
  const { userId } = await params;
  const prisma = getPrisma();
  const [user, stores, cities] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      include: {
        storesOwned: true,
        storeMembership: { include: { store: true } },
        courier: { include: { city: true } },
        orders: { orderBy: { createdAt: "desc" }, take: 5 },
      },
    }),
    prisma.store.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.city.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
  ]);
  if (!user) {
    notFound();
  }

  return (
    <AppShell>
      <main className="mx-auto max-w-5xl px-4 py-5 md:px-8">
        <PageHeader
          eyebrow="Admin"
          title={user.name}
          description="Edite dados, papel, status e vinculos operacionais."
          action={<Link className="text-sm font-bold text-primary" href="/admin/usuarios">Voltar</Link>}
        />
        <section className="mt-5 grid gap-3 md:grid-cols-3">
          <Card><p className="text-sm text-muted">Papel</p><div className="mt-2"><UserRoleBadge role={user.role} /></div></Card>
          <Card><p className="text-sm text-muted">Status</p><div className="mt-2"><UserStatusBadge isActive={user.isActive} /></div></Card>
          <Card><p className="text-sm text-muted">Pedidos como cliente</p><strong className="text-2xl">{user.orders.length}</strong></Card>
        </section>

        <form action={adminUpdateUserAction} className="mt-5 grid gap-4 rounded-lg border border-border bg-white p-4">
          <input type="hidden" name="userId" value={user.id} />
          <div className="grid gap-3 md:grid-cols-2">
            <label className="grid gap-1 text-sm font-semibold">Nome<input name="name" defaultValue={user.name} className="rounded-lg border border-border px-3 py-2" /></label>
            <label className="grid gap-1 text-sm font-semibold">Email<input name="email" type="email" defaultValue={user.email ?? ""} className="rounded-lg border border-border px-3 py-2" /></label>
            <label className="grid gap-1 text-sm font-semibold">Telefone<input name="phone" defaultValue={user.phone} className="rounded-lg border border-border px-3 py-2" /></label>
            <label className="grid gap-1 text-sm font-semibold">
              Papel
              <select name="role" defaultValue={user.role} className="rounded-lg border border-border px-3 py-2">
                <option value="CUSTOMER">Cliente</option>
                <option value="MERCHANT_OWNER">Dono</option>
                <option value="MERCHANT_STAFF">Equipe lojista</option>
                <option value="COURIER">Entregador</option>
                <option value="ADMIN">Admin</option>
              </select>
            </label>
          </div>
          <label className="flex items-center gap-2 rounded-lg border border-border p-3 text-sm font-semibold">
            <input name="isActive" type="checkbox" defaultChecked={user.isActive} /> Usuario ativo
          </label>
          <label className="grid gap-1 text-sm font-semibold">Redefinir senha temporaria<input name="temporaryPassword" type="password" className="rounded-lg border border-border px-3 py-2" /></label>
          <Button type="submit">Salvar usuario</Button>
        </form>

        <section className="mt-5 grid gap-3 md:grid-cols-2">
          <Card>
            <h2 className="font-black">Vinculo com loja</h2>
            <form action={adminUpsertStoreMemberAction} className="mt-3 grid gap-3">
              <input type="hidden" name="userId" value={user.id} />
              <label className="grid gap-1 text-sm font-semibold">
                Loja
                <select name="storeId" className="rounded-lg border border-border px-3 py-2">
                  {stores.map((store) => <option key={store.id} value={store.id}>{store.name}</option>)}
                </select>
              </label>
              <label className="grid gap-1 text-sm font-semibold">
                Papel na loja
                <select name="memberRole" defaultValue="STAFF" className="rounded-lg border border-border px-3 py-2">
                  <option value="OWNER">Dono</option>
                  <option value="MANAGER">Gerente</option>
                  <option value="STAFF">Equipe</option>
                </select>
              </label>
              <Button type="submit">Vincular loja</Button>
            </form>
            <p className="mt-3 text-sm text-muted">Vinculos: {user.storeMembership.map((member) => `${member.store.name} (${member.role})`).join(", ") || "nenhum"}</p>
          </Card>

          <Card>
            <h2 className="font-black">Vinculo entregador</h2>
            <form action={adminUpsertCourierAction} className="mt-3 grid gap-3">
              <input type="hidden" name="userId" value={user.id} />
              <label className="grid gap-1 text-sm font-semibold">
                Cidade
                <select name="cityId" defaultValue={user.courier?.cityId ?? cities[0]?.id} className="rounded-lg border border-border px-3 py-2">
                  {cities.map((city) => <option key={city.id} value={city.id}>{city.name}</option>)}
                </select>
              </label>
              <label className="grid gap-1 text-sm font-semibold">
                Status
                <select name="courierStatus" defaultValue={user.courier?.status ?? "PENDING"} className="rounded-lg border border-border px-3 py-2">
                  <option value="PENDING">Pendente</option>
                  <option value="ACTIVE">Ativo</option>
                  <option value="SUSPENDED">Suspenso</option>
                  <option value="OFFLINE">Offline</option>
                </select>
              </label>
              <label className="grid gap-1 text-sm font-semibold">Telefone operacional<input name="courierPhone" defaultValue={user.courier?.phone ?? user.phone} className="rounded-lg border border-border px-3 py-2" /></label>
              <label className="grid gap-1 text-sm font-semibold">Veiculo<input name="vehicleType" defaultValue={user.courier?.vehicleType ?? ""} className="rounded-lg border border-border px-3 py-2" /></label>
              <Button type="submit">Salvar entregador</Button>
            </form>
          </Card>
        </section>

        <div className="mt-3">
          <AuditInfoBox>Alteracoes de papel, status, senha temporaria, loja e entregador geram AuditLog.</AuditInfoBox>
        </div>
      </main>
    </AppShell>
  );
}
