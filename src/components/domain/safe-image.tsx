import { safeImageUrl } from "@/lib/media/media";

export function SafeImage({
  src,
  fallback,
  alt,
  className,
}: {
  src?: string | null;
  fallback: string;
  alt: string;
  className?: string;
}) {
  return (
    <div
      role="img"
      aria-label={alt}
      className={className}
      style={{ backgroundImage: `url(${safeImageUrl(src, fallback)})` }}
    />
  );
}
