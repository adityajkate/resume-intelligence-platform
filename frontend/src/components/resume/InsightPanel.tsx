import { motion } from 'framer-motion';
import { Badge } from '../ui/Badge';

export function InsightPanel({ title, items, empty = 'No data extracted yet.' }: { title: string; items: string[]; empty?: string }) {
  return (
    <section>
      <h3 className="mb-4 font-display text-title-md font-medium text-ink dark:text-on-dark">{title}</h3>
      {items.length ? (
        <motion.div
          initial="hidden"
          animate="show"
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05 } } }}
          className="flex flex-wrap gap-2"
        >
          {items.map((item) => (
            <motion.span
              key={item}
              variants={{
                hidden: { opacity: 0, y: 8 },
                show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] } },
              }}
            >
              <Badge>{item}</Badge>
            </motion.span>
          ))}
        </motion.div>
      ) : (
        <p className="text-body-md text-muted">{empty}</p>
      )}
    </section>
  );
}
