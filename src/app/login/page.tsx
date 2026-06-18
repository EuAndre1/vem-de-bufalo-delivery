import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const params = await searchParams;

  return (
    <AppShell>
      <main className="mx-auto flex min-h-[80vh] max-w-md flex-col justify-center px-4 py-8">
        <Card>
          <p className="text-sm font-bold uppercase tracking-[0.14em] text-primary">
            Acesso local
          </p>
          <h1 className="mt-2 text-3xl font-black">Entrar</h1>
          <p className="mt-2 text-sm leading-6 text-muted">
            Use uma conta demo do seed local para acessar painéis protegidos.
          </p>
          {params.error ? (
            <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm font-semibold text-danger">
              E-mail ou senha inválidos.
            </p>
          ) : null}
          <form action="/api/auth/login" method="post" className="mt-5 grid gap-3">
            <input type="hidden" name="next" value={params.next ?? ""} />
            <label className="grid gap-1 text-sm font-semibold">
              E-mail
              <input
                name="email"
                type="email"
                required
                className="rounded-lg border border-border bg-white px-3 py-2"
                defaultValue="admin@vemdebufalo.local"
              />
            </label>
            <label className="grid gap-1 text-sm font-semibold">
              Senha
              <input
                name="password"
                type="password"
                required
                className="rounded-lg border border-border bg-white px-3 py-2"
                defaultValue="VemDeBufalo@2026"
              />
            </label>
            <Button type="submit">Entrar</Button>
          </form>
        </Card>
      </main>
    </AppShell>
  );
}
