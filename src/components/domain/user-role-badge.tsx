import { Badge } from "@/components/ui/badge";
import type { UserRole } from "@/types/domain";

const labels: Record<UserRole, string> = {
  CUSTOMER: "Cliente",
  MERCHANT_OWNER: "Dono",
  MERCHANT_STAFF: "Equipe",
  COURIER: "Entregador",
  ADMIN: "Admin",
};

export function UserRoleBadge({ role }: { role: UserRole }) {
  return <Badge tone={role === "ADMIN" ? "danger" : role === "CUSTOMER" ? "neutral" : "success"}>{labels[role]}</Badge>;
}
