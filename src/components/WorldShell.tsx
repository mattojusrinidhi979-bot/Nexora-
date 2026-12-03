import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { WorldViewId } from '../types/world';

interface WorldShellProps {
  activeView: WorldViewId;
  onNavigate: (view: WorldViewId) => void;
  children: React.ReactNode;
}

const NAV_LINKS: Array<{ id: WorldViewId; label: string }> = [
  { id: 'world', label: 'World Map' },
  { id: 'experiences', label: 'Experiences' },
  { id: 'compare', label: 'Compare Lab' },
  { id: 'companion', label: 'Companion' },
  { id: 'opportunities', label: 'Opportunities' },
];

export function WorldShell({ activeView, onNavigate, children }: WorldShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const go = (view: WorldViewId) => {
    onNavigate(view);
    setMobileOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#090D16] text-slate-100 selection:bg-teal-400/25 selection:text-teal-100">
      {/* Subtle atmospheric observatory wash */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-56 left-1/4 h-[520px] w-[520px] rounded-full bg-teal-500/8 blur-[150px]" />
        <div className="absolute top-1/3 right-[-120px] h-[440px] w-[440px] rounded-full bg-amber-500/6 blur-[150px]" />
      </div>

      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#090D16]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => go('world')}
            className="whitespace-nowrap shrink-0 font-['Outfit'] text-xl font-bold tracking-tight text-white transition-colors hover:text-teal-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
          >
            CareerOS
          </button>

          {/* Zone 2: 5 clean single-line text nav links */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-6 md:flex">
            {NAV_LINKS.map((link) => {
              const active = activeView === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => go(link.id)}
                  className={`whitespace-nowrap shrink-0 border-b-2 py-1 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
                    active
                      ? 'border-teal-400 text-teal-300'
                      : 'border-transparent text-slate-300 hover:border-slate-600 hover:text-white'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary CTA */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => go('identity')}
              className={`whitespace-nowrap shrink-0 rounded-lg px-4 py-2 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 sm:text-sm ${
                activeView === 'identity'
                  ? 'bg-teal-300 text-slate-950'
                  : 'bg-teal-400 text-slate-950 hover:bg-teal-300'
              }`}
            >
              My Identity
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="inline-flex rounded-lg border border-slate-800 p-2 text-slate-300 hover:text-white md:hidden"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="border-t border-slate-800 bg-[#0D1322] px-4 py-3 md:hidden">
            <div className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => {
                const active = activeView === link.id;
                return (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => go(link.id)}
                    className={`rounded-lg px-3 py-2.5 text-left text-sm font-medium ${
                      active ? 'bg-teal-400/12 text-teal-300' : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {link.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </header>

      <main className="relative z-10 mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}
