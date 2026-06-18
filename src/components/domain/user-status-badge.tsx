import { Badge } from "@/components/ui/badge";

export function UserStatusBadge({ isActive }: { isActive: boolean }) {
  return <Badge tone={isActive ? "success" : "warning"}>{isActive ? "Ativo" : "Inativo"}</Badge>;
}
