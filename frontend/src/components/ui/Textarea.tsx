import { cn } from '../../lib/cn';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  helper?: string;
}

export function Textarea({ label, helper, className, ...props }: TextareaProps) {
  return (
    <label className="block space-y-2">
      {label && <span className="block text-body-md font-medium text-ink dark:text-on-dark">{label}</span>}
      <textarea
        className={cn(
          'min-h-32 w-full rounded-sm border border-hairline bg-canvas px-4 py-3 text-body-md text-ink outline-none transition-colors duration-300',
          'placeholder:text-muted',
          'hover:border-body',
          'focus-visible:border-info-border focus-visible:shadow-button-focus',
          'dark:bg-surface-dark dark:text-on-dark dark:border-border-strong',
          className
        )}
        {...props}
      />
      {helper && <span className="block text-body-md text-muted">{helper}</span>}
    </label>
  );
}
