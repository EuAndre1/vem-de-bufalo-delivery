import { SafeImage } from "@/components/domain/safe-image";
import { imagePlaceholders } from "@/lib/media/media";

export function ProductImageField({ imageUrl }: { imageUrl?: string | null }) {
  return (
    <label className="grid gap-1 text-sm font-semibold">
      Imagem do produto
      <input name="imageUrl" defaultValue={imageUrl ?? ""} placeholder="https://..." className="rounded-lg border border-border px-3 py-2" />
      <SafeImage src={imageUrl} fallback={imagePlaceholders.product} alt="Previa do produto" className="h-36 rounded-lg bg-cover bg-center ring-1 ring-border" />
      <span className="text-xs font-normal text-muted">Use URL http/https de imagem jpg, png, webp ou gif.</span>
    </label>
  );
}
