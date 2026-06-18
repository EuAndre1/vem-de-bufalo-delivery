import { Card } from "@/components/ui/card";

export function DashboardStatCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <Card>
      <Icon className="h-5 w-5 text-primary" />
      <p className="mt-3 text-sm text-muted">{label}</p>
      <strong className="text-2xl">{value}</strong>
    </Card>
  );
}
