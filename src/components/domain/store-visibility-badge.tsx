import { Badge } from "@/components/ui/badge";

export function StoreVisibilityBadge({ status, isOpen }: { status: "PENDING" | "ACTIVE" | "SUSPENDED"; isOpen?: boolean }) {
  if (status === "SUSPENDED") {
    return <Badge tone="danger">Suspensa</Badge>;
  }

  if (status === "PENDING") {
    return <Badge tone="warning">Em breve</Badge>;
  }

  return <Badge tone={isOpen ? "success" : "warning"}>{isOpen ? "Aberta" : "Fechada"}</Badge>;
}
