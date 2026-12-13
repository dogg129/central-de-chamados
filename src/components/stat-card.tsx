import { Card } from "@/components/ui/card"

export function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <Card size="sm" className="gap-1 px-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="text-3xl font-semibold">{value}</p>
    </Card>
  )
}
