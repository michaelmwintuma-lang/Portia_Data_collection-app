import React from 'react';
import {
  BarChart3,
  Database,
  Download,
  Home,
  ShieldCheck,
} from 'lucide-react';
import type { RouteView } from '../types/research';

interface LayoutProps {
  currentView: RouteView;
  onNavigate: (view: RouteView) => void;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ currentView, onNavigate, children }) => {

  const navItems: { id: RouteView; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'Home', icon: <Home className="w-4 h-4" /> },
    { id: 'dashboard', label: 'Dashboard', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'records', label: 'Records', icon: <Database className="w-4 h-4" /> },
    { id: 'export', label: 'Export', icon: <Download className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f6f8] text-slate-900 overflow-x-hidden w-full">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[#bd3b35] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
      >
        Skip to main content
      </a>

      <header className="bg-[#bd3b35] text-white sticky top-0 z-30 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between min-h-16 py-2.5 gap-2">
            <button
              onClick={() => onNavigate('home')}
              className="flex items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-md px-1 py-1"
            >
              <ShieldCheck className="w-6 h-6 text-white shrink-0" aria-hidden="true" />
              <div>
                <p className="text-sm font-extrabold tracking-[0.08em] uppercase leading-tight">
                  WA MUNICIPALITY IPC RESEARCH
                </p>
                <p className="text-[11px] text-white/85">
                  SD Dombo UBIDS • Healthcare Waste &amp; IPC Study
                </p>
              </div>
            </button>

            <nav aria-label="Primary" className="flex flex-wrap items-center gap-1">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={`inline-flex items-center gap-1.5 min-h-10 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    currentView === item.id
                      ? 'bg-white text-[#bd3b35]'
                      : 'text-white/95 hover:bg-[#a3302b]'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>
      </header>

      <main id="main-content" className="flex-1 max-w-6xl w-full min-w-0 mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {currentView !== 'home' && (
          <div className="mb-5">
            <button
              onClick={() => onNavigate('home')}
              className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-[#bd3b35] hover:text-[#a3302b] cursor-pointer"
            >
              ← Back to Home
            </button>
          </div>
        )}
        {children}
      </main>

      <footer className="bg-white border-t border-slate-200 py-4 text-center text-xs text-slate-500 px-4">
        Researcher: Yagason Portia • SD Dombo University of Business and Integrated Development Studies, Ghana • Academic Research Data Collection Only
      </footer>
    </div>
  );
};
