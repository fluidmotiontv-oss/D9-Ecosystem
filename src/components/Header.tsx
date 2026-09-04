import React from 'react';
import { AppView } from '../types';
import { LayoutGrid, Shield, Zap, Hexagon, ChevronDown, Bot, Key } from 'lucide-react';

interface HeaderProps {
  currentView: AppView;
  onViewChange: (view: AppView) => void;
  activeAgentName?: string;
  onToggleDrawer: () => void;
  onOpenSettings: () => void;
}

export function Header({ currentView, onViewChange, activeAgentName, onToggleDrawer, onOpenSettings }: HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);

  const apps = [
    {
      id: 'dragon9',
      name: 'Dragon9 Entry',
      url: 'd9-landing-325059997367.asia-southeast1.run.app',
      icon: Hexagon,
      color: 'text-blue-400',
    },
    {
      id: 'aegis',
      name: 'Aegis Generator',
      url: 'aegis-agent-generator.ai.studio',
      icon: Shield,
      color: 'text-indigo-400',
    },
    {
      id: 'revenue_engine',
      name: 'RevenueEngine Platform',
      url: 'revenueengine-ai-325059997367.asia-southeast1.run.app',
      icon: Zap,
      color: 'text-emerald-400',
    },
  ] as const;

  const currentApp = apps.find(a => a.id === currentView) || apps[1];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-slate-950/60 backdrop-blur-md">
      <div className="flex h-16 items-center px-6 justify-between max-w-7xl mx-auto">
        <div className="flex items-center gap-6">
          {/* App Launcher / Navigation Switcher */}
          <div className="relative">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="flex items-center gap-2 rounded-lg bg-white/5 px-3 py-2 text-sm font-medium hover:bg-white/10 transition-colors border border-white/10"
            >
              <LayoutGrid className="h-4 w-4 text-slate-400" />
              <span className="text-slate-200">App Launcher</span>
              <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform ${isMenuOpen ? 'rotate-180' : ''}`} />
            </button>

            {isMenuOpen && (
              <div className="absolute left-0 mt-2 w-80 rounded-xl border border-white/10 bg-slate-900/95 p-2 shadow-2xl backdrop-blur-xl">
                <div className="mb-2 px-3 py-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Unified Ecosystem
                </div>
                <div className="flex flex-col gap-1">
                  {apps.map((app) => {
                    const Icon = app.icon;
                    const isActive = currentView === app.id;
                    return (
                      <button
                        key={app.id}
                        onClick={() => {
                          onViewChange(app.id as AppView);
                          setIsMenuOpen(false);
                        }}
                        className={`flex w-full items-start gap-3 rounded-lg p-3 text-left transition-all ${
                          isActive ? 'bg-white/10' : 'hover:bg-white/5'
                        }`}
                      >
                        <div className={`mt-0.5 rounded-md bg-slate-800 p-1.5 border border-white/5 ${app.color}`}>
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className="flex-1">
                          <div className="text-sm font-medium text-slate-200 flex items-center justify-between">
                            {app.name}
                            {isActive && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]"></span>}
                          </div>
                          <div className="text-xs text-slate-500 font-mono truncate w-52 mt-1">
                            {app.url}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Current App Indicator */}
          <div className="h-6 w-px bg-white/10 hidden md:block"></div>
          <div className="hidden md:flex items-center gap-2">
            <currentApp.icon className={`h-5 w-5 ${currentApp.color}`} />
            <span className="font-semibold text-slate-100">{currentApp.name}</span>
          </div>
        </div>

        {/* Right Side Tools */}
        <div className="flex items-center gap-4">
          {currentView === 'revenue_engine' && activeAgentName && (
            <div className="flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 shadow-[0_0_15px_rgba(16,185,129,0.15)]">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-xs font-medium text-emerald-300">
                Active Copilot: {activeAgentName}
              </span>
            </div>
          )}
          
          <button 
            onClick={onToggleDrawer}
            className="flex items-center gap-2 h-9 px-3 rounded-lg bg-indigo-500/10 text-sm font-medium text-indigo-300 border border-indigo-500/30 hover:bg-indigo-500/20 transition-colors"
          >
            <Bot className="h-4 w-4" />
            <span className="hidden sm:inline">Agent Roster</span>
          </button>
          
          <button 
            onClick={onOpenSettings}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-800 text-slate-300 border border-white/10 hover:bg-slate-700 transition-colors"
            title="Commercial Licensing & API Keys"
          >
            <Key className="h-4 w-4" />
          </button>
          <button className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-800 text-sm font-medium text-slate-300 border border-white/10 hover:bg-slate-700 transition-colors">
            U
          </button>
        </div>
      </div>
    </header>
  );
}
