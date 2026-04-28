import { cn } from '../../lib/cn';

interface TabsProps {
  tabs: string[];
  active: string;
  onChange: (tab: string) => void;
}

export function Tabs({ tabs, active, onChange }: TabsProps) {
  return (
    <div className="flex flex-wrap gap-2 border-b border-hairline pb-4">
      {tabs.map((tab) => (
        <button
          key={tab}
          onClick={() => onChange(tab)}
          className={cn(
            'rounded px-4 py-2 text-body-md font-medium transition-colors duration-300',
            active === tab
              ? 'bg-surface-soft text-ink dark:text-on-dark'
              : 'text-muted hover:text-body dark:hover:text-on-dark hover:bg-surface-soft/50',
          )}
        >
          {tab}
        </button>
      ))}
    </div>
  );
}
