import { DomainError } from "@/lib/domain-error";

const allowedExtensions = new Set(["jpg", "jpeg", "png", "webp", "gif"]);

export const imagePlaceholders = {
  storeLogo: "/icon.svg",
  storeCover: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1200&q=80",
  product: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=80",
} as const;

export function normalizeImageUrl(value?: string | null) {
  const raw = value?.trim();
  if (!raw) {
    return null;
  }

  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new DomainError("VALIDATION_ERROR", "URL de imagem invalida.");
  }

  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new DomainError("VALIDATION_ERROR", "Imagem deve usar URL http ou https.");
  }

  const pathname = url.pathname.toLowerCase();
  const extension = pathname.includes(".") ? pathname.split(".").pop() : "";
  const hasImageExtension = extension ? allowedExtensions.has(extension) : false;
  const isKnownImageService = ["images.unsplash.com", "res.cloudinary.com", "storage.googleapis.com"].includes(url.hostname);

  if (!hasImageExtension && !isKnownImageService) {
    throw new DomainError("VALIDATION_ERROR", "Imagem deve apontar para jpg, png, webp ou gif.");
  }

  url.hash = "";
  return url.toString();
}

export function safeImageUrl(value: string | null | undefined, fallback: string) {
  try {
    return normalizeImageUrl(value) ?? fallback;
  } catch {
    return fallback;
  }
}

export function extractImageMetadata(url: string) {
  const parsed = new URL(url);
  const filename = decodeURIComponent(parsed.pathname.split("/").filter(Boolean).pop() ?? "imagem");
  const extension = filename.includes(".") ? filename.split(".").pop()?.toLowerCase() : undefined;
  const mimeType = extension && allowedExtensions.has(extension) ? `image/${extension === "jpg" ? "jpeg" : extension}` : null;

  return { filename, mimeType };
}
