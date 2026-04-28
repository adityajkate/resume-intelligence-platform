import { forwardRef } from 'react';
import { HTMLMotionProps, motion } from 'framer-motion';
import { cn } from '../../lib/cn';

type Variant = 'primary' | 'secondary' | 'secondary-on-dark' | 'ghost';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps extends HTMLMotionProps<'button'> {
  variant?: Variant;
  size?: Size;
}

const variantClasses: Record<Variant, string> = {
  primary: 'bg-primary text-on-primary border-0 shadow-button-rest hover:bg-primary-active',
  secondary: 'bg-canvas text-ink border border-hairline hover:border-ink',
  'secondary-on-dark': 'bg-canvas text-ink border border-hairline hover:border-ink',
  ghost: 'bg-transparent text-muted border-0 hover:bg-surface-soft',
};

const sizeClasses: Record<Size, string> = {
  sm: 'h-10 px-4 text-body-md',
  md: 'h-12 px-6 text-button',
  lg: 'h-14 px-8 text-button',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant = 'primary', size = 'md', disabled, children, ...props },
  ref,
) {
  return (
    <motion.button
      ref={ref}
      whileTap={disabled ? undefined : { scale: 0.98 }}
      transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
      disabled={disabled}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-40',
        variantClasses[variant],
        sizeClasses[size],
        className,
      )}
      {...props}
    >
      {children}
    </motion.button>
  );
});
