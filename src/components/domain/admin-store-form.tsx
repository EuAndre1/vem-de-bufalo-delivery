import { Button } from "@/components/ui/button";
import { AdminStoreOwnerSelector } from "@/components/domain/admin-store-owner-selector";
import { StoreMediaFields } from "@/components/domain/store-media-fields";
import { StoreStatusControl } from "@/components/domain/store-status-control";

type StoreFormData = {
  id?: string;
  ownerId?: string;
  cityId?: string;
  categoryId?: string;
  name?: string;
  slug?: string;
  description?: string | null;
  phone?: string | null;
  whatsapp?: string | null;
  document?: string | null;
  logoUrl?: string | null;
  coverUrl?: string | null;
  status?: "PENDING" | "ACTIVE" | "SUSPENDED";
  isOpen?: boolean;
  serviceMode?: "DELIVERY" | "PICKUP" | "DELIVERY_AND_PICKUP";
  minOrderValue?: number;
  avgPrepTimeMinutes?: number;
  commissionRate?: { toString(): string } | number;
  acceptsCash?: boolean;
  acceptsPixManual?: boolean;
  acceptsCardOnDelivery?: boolean;
  pixKey?: string | null;
};

function reais(cents?: number) {
  return ((cents ?? 0) / 100).toFixed(2);
}

function commission(value?: { toString(): string } | number) {
  return value === undefined ? "10" : (Number(value) * 100).toFixed(2);
}

export function AdminStoreForm({
  action,
  store,
  users,
  cities,
  categories,
  submitLabel,
}: {
  action: (formData: FormData) => void | Promise<void>;
  store?: StoreFormData;
  users: { id: string; name: string; email: string | null; role: string }[];
  cities: { id: string; name: string }[];
  categories: { id: string; name: string }[];
  submitLabel: string;
}) {
  const acceptsDelivery = store?.serviceMode !== "PICKUP";
  const acceptsPickup = store?.serviceMode !== "DELIVERY";

  return (
    <form action={action} className="grid gap-4 rounded-lg border border-border bg-white p-4">
      {store?.id ? <input type="hidden" name="storeId" value={store.id} /> : null}
      <div className="grid gap-3 md:grid-cols-2">
        <label className="grid gap-1 text-sm font-semibold">
          Nome
          <input name="name" defaultValue={store?.name ?? ""} className="rounded-lg border border-border px-3 py-2" />
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          Slug
          <input name="slug" defaultValue={store?.slug ?? ""} placeholder="nome-da-loja" className="rounded-lg border border-border px-3 py-2" />
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          Cidade
          <select name="cityId" defaultValue={store?.cityId ?? ""} className="rounded-lg border border-border px-3 py-2">
            <option value="">Selecione</option>
            {cities.map((city) => <option key={city.id} value={city.id}>{city.name}</option>)}
          </select>
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          Categoria principal
          <select name="categoryId" defaultValue={store?.categoryId ?? ""} className="rounded-lg border border-border px-3 py-2">
            <option value="">Selecione</option>
            {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
        </label>
        <StoreStatusControl status={store?.status} />
        <label className="grid gap-1 text-sm font-semibold">
          Comissao (%)
          <input name="commissionRate" defaultValue={commission(store?.commissionRate)} inputMode="decimal" className="rounded-lg border border-border px-3 py-2" />
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          Telefone
          <input name="phone" defaultValue={store?.phone ?? ""} className="rounded-lg border border-border px-3 py-2" />
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          WhatsApp
          <input name="whatsapp" defaultValue={store?.whatsapp ?? ""} className="rounded-lg border border-border px-3 py-2" />
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          Documento
          <input name="document" defaultValue={store?.document ?? ""} className="rounded-lg border border-border px-3 py-2" />
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          Pedido minimo
          <input name="minOrderValue" defaultValue={reais(store?.minOrderValue)} inputMode="decimal" className="rounded-lg border border-border px-3 py-2" />
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          Tempo medio
          <input name="avgPrepTimeMinutes" type="number" min={1} max={240} defaultValue={store?.avgPrepTimeMinutes ?? 30} className="rounded-lg border border-border px-3 py-2" />
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          Chave Pix
          <input name="pixKey" defaultValue={store?.pixKey ?? ""} className="rounded-lg border border-border px-3 py-2" />
        </label>
      </div>

      <label className="grid gap-1 text-sm font-semibold">
        Descricao
        <textarea name="description" defaultValue={store?.description ?? ""} className="min-h-24 rounded-lg border border-border px-3 py-2" />
      </label>

      <StoreMediaFields logoUrl={store?.logoUrl} coverUrl={store?.coverUrl} />

      <AdminStoreOwnerSelector users={users} ownerId={store?.ownerId} />

      <div className="grid gap-2 text-sm md:grid-cols-2">
        <label className="flex items-center gap-2 rounded-lg border border-border p-3"><input name="acceptsPixManual" type="checkbox" defaultChecked={store?.acceptsPixManual ?? true} /> Pix manual</label>
        <label className="flex items-center gap-2 rounded-lg border border-border p-3"><input name="acceptsCash" type="checkbox" defaultChecked={store?.acceptsCash ?? true} /> Dinheiro</label>
        <label className="flex items-center gap-2 rounded-lg border border-border p-3"><input name="acceptsCardOnDelivery" type="checkbox" defaultChecked={store?.acceptsCardOnDelivery ?? true} /> Cartao na entrega</label>
        <label className="flex items-center gap-2 rounded-lg border border-border p-3"><input name="isOpen" type="checkbox" defaultChecked={store?.isOpen ?? false} /> Aberta manualmente</label>
        <label className="flex items-center gap-2 rounded-lg border border-border p-3"><input name="acceptsDelivery" type="checkbox" defaultChecked={acceptsDelivery} /> Delivery</label>
        <label className="flex items-center gap-2 rounded-lg border border-border p-3"><input name="acceptsPickup" type="checkbox" defaultChecked={acceptsPickup} /> Retirada</label>
      </div>

      <Button type="submit">{submitLabel}</Button>
    </form>
  );
}
