import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';

export function AppLayout() {
  return (
    <div className="min-h-screen bg-canvas dark:bg-surface-dark transition-colors duration-300">
      <Navbar />
      <Outlet />
    </div>
  );
}
