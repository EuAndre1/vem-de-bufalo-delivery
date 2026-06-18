import { imagePlaceholders } from "@/lib/media/media";
import { SafeImage } from "@/components/domain/safe-image";

export function StoreMediaFields({
  logoUrl,
  coverUrl,
}: {
  logoUrl?: string | null;
  coverUrl?: string | null;
}) {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      <label className="grid gap-1 text-sm font-semibold">
        Logo da loja
        <input name="logoUrl" defaultValue={logoUrl ?? ""} placeholder="https://..." className="rounded-lg border border-border px-3 py-2" />
        <SafeImage src={logoUrl} fallback={imagePlaceholders.storeLogo} alt="Previa do logo" className="h-20 w-20 rounded-lg bg-cover bg-center ring-1 ring-border" />
      </label>
      <label className="grid gap-1 text-sm font-semibold">
        Capa da loja
        <input name="coverUrl" defaultValue={coverUrl ?? ""} placeholder="https://..." className="rounded-lg border border-border px-3 py-2" />
        <SafeImage src={coverUrl} fallback={imagePlaceholders.storeCover} alt="Previa da capa" className="h-28 rounded-lg bg-cover bg-center ring-1 ring-border" />
      </label>
    </div>
  );
}
