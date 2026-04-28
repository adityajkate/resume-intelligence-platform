import { Link, NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BriefcaseBusiness, FileText, LayoutDashboard, MessageSquareText, Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '../ui/Button';
import { cn } from '../../lib/cn';

const navItems = [
  { to: '/upload', label: 'Upload' },
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/chat', label: 'Chat' },
  { to: '/jobs', label: 'Jobs' },
];

export function Navbar() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  return (
    <header className="sticky top-0 z-40 bg-canvas/90 backdrop-blur-sm border-b border-hairline">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-12 py-4">
        <Link to="/" className="flex items-center gap-3">
          <motion.span layoutId="brand-title" className="font-display text-xl font-medium text-ink dark:text-on-dark">
            Resume Intelligence
          </motion.span>
        </Link>
        <nav className="hidden items-center gap-1 md:flex">
          {navItems.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  'flex h-10 items-center px-4 font-medium text-body-md transition-colors duration-300 rounded-lg',
                  isActive
                    ? 'text-ink dark:text-on-dark'
                    : 'text-muted hover:text-body dark:hover:text-on-dark hover:bg-surface-soft',
                )
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setDark((value) => !value)}
          aria-label="Toggle theme"
        >
          {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>
      </div>
    </header>
  );
}
