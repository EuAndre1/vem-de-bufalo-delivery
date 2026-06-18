import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { AuditInfoBox } from "@/components/domain/audit-info-box";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { requireCurrentAdmin } from "@/lib/auth/session";
import { getPrisma } from "@/lib/db/prisma";
import { adminUpsertPlatformSettingAction } from "@/server/actions/admin-governance-actions";

export const dynamic = "force-dynamic";

const suggestedSettings = [
  ["platform.public_name", "Vem de Bufalo"],
  ["support.whatsapp", ""],
  ["support.email", ""],
  ["finance.default_commission_percent", "10"],
  ["finance.default_service_fee", "0"],
  ["payment.platform_pix_key", ""],
  ["payment.pix_manual_message", "Envie o comprovante apos concluir o pedido."],
  ["operations.closed_store_policy", "show_closed"],
  ["operations.public_merchant_signup", "false"],
] as const;

export default async function AdminSettingsPage() {
  await requireCurrentAdmin();
  const settings = await getPrisma().platformSetting.findMany({ orderBy: { key: "asc" } });
  const settingMap = new Map(settings.map((setting) => [setting.key, String(setting.value)]));

  return (
    <AppShell>
      <main className="mx-auto max-w-5xl px-4 py-5 md:px-8">
        <PageHeader eyebrow="Admin" title="Configuracoes da plataforma" description="Parametros operacionais e financeiros globais." action={<Link className="text-sm font-bold text-primary" href="/admin">Voltar</Link>} />
        <section className="mt-5 grid gap-3">
          {suggestedSettings.map(([key, fallback]) => (
            <Card key={key}>
              <form action={adminUpsertPlatformSettingAction} className="grid gap-3 md:grid-cols-[260px_1fr_120px] md:items-end">
                <label className="grid gap-1 text-sm font-semibold">Chave<input name="key" defaultValue={key} className="rounded-lg border border-border px-3 py-2" /></label>
                <label className="grid gap-1 text-sm font-semibold">Valor<input name="value" defaultValue={settingMap.get(key) ?? fallback} className="rounded-lg border border-border px-3 py-2" /></label>
                <Button type="submit">Salvar</Button>
              </form>
            </Card>
          ))}
        </section>
        <div className="mt-3"><AuditInfoBox>Alteracoes financeiras e chave Pix geram AuditLog sem expor valor sensivel em metadados.</AuditInfoBox></div>
      </main>
    </AppShell>
  );
}
