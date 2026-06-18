import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { AuditInfoBox } from "@/components/domain/audit-info-box";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { requireCurrentAdmin } from "@/lib/auth/session";
import { adminCreateUserAction } from "@/server/actions/admin-governance-actions";

export const dynamic = "force-dynamic";

export default async function NewAdminUserPage() {
  await requireCurrentAdmin();
  return (
    <AppShell>
      <main className="mx-auto max-w-4xl px-4 py-5 md:px-8">
        <PageHeader title="Novo usuario" eyebrow="Admin" action={<Link className="text-sm font-bold text-primary" href="/admin/usuarios">Voltar</Link>} />
        <form action={adminCreateUserAction} className="mt-5 grid gap-4 rounded-lg border border-border bg-white p-4">
          <UserFields />
          <Button type="submit">Criar usuario</Button>
        </form>
        <div className="mt-3">
          <AuditInfoBox>Senha temporaria nao e registrada em AuditLog. Em producao, substituir por convite/reset com token.</AuditInfoBox>
        </div>
      </main>
    </AppShell>
  );
}

function UserFields() {
  return (
    <>
      <div className="grid gap-3 md:grid-cols-2">
        <label className="grid gap-1 text-sm font-semibold">Nome<input name="name" className="rounded-lg border border-border px-3 py-2" /></label>
        <label className="grid gap-1 text-sm font-semibold">Email<input name="email" type="email" className="rounded-lg border border-border px-3 py-2" /></label>
        <label className="grid gap-1 text-sm font-semibold">Telefone<input name="phone" className="rounded-lg border border-border px-3 py-2" /></label>
        <label className="grid gap-1 text-sm font-semibold">
          Papel
          <select name="role" defaultValue="CUSTOMER" className="rounded-lg border border-border px-3 py-2">
            <option value="CUSTOMER">Cliente</option>
            <option value="MERCHANT_OWNER">Dono</option>
            <option value="MERCHANT_STAFF">Equipe lojista</option>
            <option value="COURIER">Entregador</option>
            <option value="ADMIN">Admin</option>
          </select>
        </label>
      </div>
      <label className="grid gap-1 text-sm font-semibold">Senha temporaria<input name="temporaryPassword" type="password" placeholder="VemDeBufalo@2026" className="rounded-lg border border-border px-3 py-2" /></label>
    </>
  );
}
