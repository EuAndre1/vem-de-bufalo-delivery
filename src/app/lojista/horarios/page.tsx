import Link from "next/link";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { requireCurrentMerchant } from "@/lib/auth/session";
import { getCurrentMerchantStore } from "@/server/repositories/merchant-repository";
import { deleteStoreScheduleAction, upsertStoreScheduleAction } from "@/server/actions/merchant-management-actions";

export const dynamic = "force-dynamic";

const weekdays = ["Domingo", "Segunda", "Terca", "Quarta", "Quinta", "Sexta", "Sabado"];

export default async function MerchantSchedulesPage() {
  const user = await requireCurrentMerchant();
  const store = await getCurrentMerchantStore(user);
  if (!store) {
    redirect("/delivery");
  }
  const schedulesByDay = new Map<number, typeof store.schedules>();
  for (const schedule of store.schedules ?? []) {
    schedulesByDay.set(schedule.weekday, [...(schedulesByDay.get(schedule.weekday) ?? []), schedule]);
  }

  return (
    <AppShell>
      <main className="mx-auto max-w-5xl px-4 py-5 md:px-8">
        <PageHeader
          eyebrow="Lojista"
          title="Horarios da loja"
          description="Cadastre multiplos intervalos por dia. Sobreposicoes sao bloqueadas no servidor."
          action={<Link className="text-sm font-bold text-primary" href="/lojista">Voltar</Link>}
        />
        <section className="mt-5 grid gap-3 md:grid-cols-2">
          {weekdays.map((day, weekday) => {
            const schedules = schedulesByDay.get(weekday) ?? [];
            return (
              <Card key={day}>
                <div className="grid gap-3">
                  <h2 className="font-black">{day}</h2>
                  {schedules.length === 0 ? <p className="text-sm text-muted">Sem intervalos cadastrados. Dia fechado.</p> : null}
                  {schedules.map((schedule) => (
                    <form key={schedule.id} action={upsertStoreScheduleAction} className="grid gap-2 rounded-lg border border-border p-3">
                      <input type="hidden" name="storeId" value={store.id} />
                      <input type="hidden" name="weekday" value={weekday} />
                      <input type="hidden" name="scheduleId" value={schedule.id} />
                      <div className="grid grid-cols-2 gap-2">
                        <label className="grid gap-1 text-sm font-semibold">
                          Abertura
                          <input name="openTime" type="time" defaultValue={schedule.openTime} className="rounded-lg border border-border px-3 py-2" />
                        </label>
                        <label className="grid gap-1 text-sm font-semibold">
                          Fechamento
                          <input name="closeTime" type="time" defaultValue={schedule.closeTime} className="rounded-lg border border-border px-3 py-2" />
                        </label>
                      </div>
                      <div className="grid gap-2 sm:grid-cols-2">
                        <label className="flex items-center gap-2 text-sm font-semibold">
                          <input name="isClosed" type="checkbox" defaultChecked={schedule.isClosed} /> Fechado
                        </label>
                        <Button type="submit">Salvar</Button>
                      </div>
                    </form>
                  ))}
                  {schedules.map((schedule) => (
                    <form key={`${schedule.id}-delete`} action={deleteStoreScheduleAction}>
                      <input type="hidden" name="scheduleId" value={schedule.id} />
                      <Button type="submit" variant="danger">Remover intervalo {schedule.openTime}-{schedule.closeTime}</Button>
                    </form>
                  ))}
                </div>
                <form action={upsertStoreScheduleAction} className="mt-3 grid gap-3 rounded-lg border border-dashed border-border p-3">
                  <input type="hidden" name="storeId" value={store.id} />
                  <input type="hidden" name="weekday" value={weekday} />
                  <p className="text-sm font-bold">Novo intervalo</p>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="grid gap-1 text-sm font-semibold">
                      Abertura
                      <input name="openTime" type="time" defaultValue="08:00" className="rounded-lg border border-border px-3 py-2" />
                    </label>
                    <label className="grid gap-1 text-sm font-semibold">
                      Fechamento
                      <input name="closeTime" type="time" defaultValue="18:00" className="rounded-lg border border-border px-3 py-2" />
                    </label>
                  </div>
                  <Button type="submit">Adicionar intervalo</Button>
                </form>
              </Card>
            );
          })}
        </section>
      </main>
    </AppShell>
  );
}
