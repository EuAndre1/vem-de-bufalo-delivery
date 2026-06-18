import { cn } from "@/lib/utils";

export function Badge({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: "neutral" | "success" | "warning" | "danger";
}) {
  const tones = {
    neutral: "bg-white text-foreground ring-border",
    success: "bg-green-50 text-green-700 ring-green-200",
    warning: "bg-yellow-50 text-yellow-800 ring-yellow-200",
    danger: "bg-red-50 text-red-700 ring-red-200",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1",
        tones[tone],
      )}
    >
      {children}
    </span>
  );
}
