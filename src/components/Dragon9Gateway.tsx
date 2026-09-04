import React from 'react';
import { Hexagon } from 'lucide-react';

export function Dragon9Gateway() {
  return (
    <div className="flex flex-col items-center justify-center h-[calc(100vh-4rem)] text-center px-4">
      <div className="relative mb-8">
        <div className="absolute inset-0 bg-blue-500/20 blur-3xl rounded-full"></div>
        <Hexagon className="h-24 w-24 text-blue-400 relative z-10 mx-auto" strokeWidth={1.5} />
      </div>
      <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
        Dragon9 Gateway
      </h1>
      <p className="text-slate-400 max-w-lg mb-8 text-lg">
        The entry point to the unified enterprise intelligence ecosystem. Access Aegis Agent Generator or RevenueEngine AI from the App Launcher above.
      </p>
      
      <div className="p-4 bg-slate-900/50 border border-white/10 rounded-xl inline-block text-left text-sm font-mono text-slate-500 max-w-xl w-full">
        <div className="text-blue-400 mb-2"># System Diagnostics</div>
        <div>Gateway Status: <span className="text-emerald-400">ONLINE</span></div>
        <div>Cross-App State Sync: <span className="text-emerald-400">ACTIVE</span> (localStorage)</div>
        <div>Connected Modules: Aegis Generator, RevenueEngine AI</div>
      </div>
    </div>
  );
}
