import { HTMLMotionProps, motion } from 'framer-motion';
import { cn } from '../../lib/cn';

interface CardProps extends HTMLMotionProps<'div'> {
  elevated?: boolean;
  interactive?: boolean;
}

export function Card({ className, elevated, interactive, children, ...props }: CardProps) {
  return (
    <motion.div
      whileHover={interactive ? { y: -2 } : undefined}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        'rounded-lg p-8 transition-colors duration-300',
        elevated
          ? 'bg-surface-soft border-0'
          : 'bg-canvas border border-hairline',
        className,
      )}
      {...props}
    >
      {children}
    </motion.div>
  );
}
