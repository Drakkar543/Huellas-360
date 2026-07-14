import type { ReactNode } from 'react';
import { Sidebar } from './Sidebar';

interface LayoutProps {
  children: ReactNode;
  activePage: string;
  setActivePage: (page: string) => void;
}

export function Layout({ children, activePage, setActivePage }: LayoutProps) {

  const bgColors: Record<string, string> = {
    dashboard: 'var(--bg-dashboard)',
    areas: 'var(--bg-areas)',
    individual: 'var(--bg-individual)',
    admin: 'var(--bg-admin)',
    evaluacion: 'var(--bg-evaluacion)'
  };

  return (
    <div className="min-h-screen relative flex transition-colors duration-700 ease-in-out" style={{ backgroundColor: bgColors[activePage] || 'var(--color-bg)' }}>
      <Sidebar activePage={activePage} setActivePage={setActivePage} />
      <main className="flex-1 pl-[280px] md:pl-[300px] pr-4 py-8 md:pr-10 md:py-12 max-w-[1700px] mx-auto w-full relative z-0">
        <div className="bg-[var(--color-surface)]/40 backdrop-blur-3xl min-h-full rounded-[40px] p-8 md:p-12 shadow-2xl border border-[var(--theme-bdr)]/30">
          {children}
        </div>
      </main>
    </div>
  );
}
