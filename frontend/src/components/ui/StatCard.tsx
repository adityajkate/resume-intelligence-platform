import { Card } from './Card';

export function StatCard({ label, value, detail }: { label: string; value: string | number; detail?: string }) {
  return (
    <Card className="p-6" interactive>
      <p className="text-body-md font-medium text-muted">{label}</p>
      <p className="mt-3 font-display text-4xl font-normal text-ink dark:text-on-dark">{value}</p>
      {detail && <p className="mt-2 text-body-md text-muted">{detail}</p>}
    </Card>
  );
}
