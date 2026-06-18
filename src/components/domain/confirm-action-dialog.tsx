import type { ReactNode } from "react";

export function ConfirmActionDialog({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="rounded-lg border border-border bg-orange-50 p-3">
      <p className="text-sm font-black">{title}</p>
      <div className="mt-2">{children}</div>
    </div>
  );
}
