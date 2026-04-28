import { cn } from '../../lib/cn';

type BadgeTone = 'filter' | 'active' | 'success' | 'warning' | 'error' | 'info';

const toneClasses: Record<BadgeTone, string> = {
  filter: 'border border-hairline bg-surface-soft text-muted',
  active: 'border-0 bg-primary text-on-primary',
  success: 'border-0 bg-success/10 text-success',
  warning: 'border-0 bg-signature-mustard/20 text-signature-mustard',
  error: 'border-0 bg-signature-coral/10 text-signature-coral',
  info: 'border-0 bg-info/10 text-info',
};

export function Badge({ tone = 'filter', className, children }: { tone?: BadgeTone; className?: string; children: React.ReactNode }) {
  return (
    <span className={cn('inline-flex rounded px-2 py-1 text-body-md font-medium', toneClasses[tone], className)}>
      {children}
    </span>
  );
}
