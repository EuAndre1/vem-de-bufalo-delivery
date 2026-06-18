import { Card } from "@/components/ui/card";

export function AuditInfoBox({ children }: { children: React.ReactNode }) {
  return (
    <Card className="bg-orange-50 text-sm text-muted">
      <strong className="block text-foreground">Auditoria</strong>
      <p className="mt-1">{children}</p>
    </Card>
  );
}
