import React from 'react';
import { Hexagon, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

interface Dragon9GatewayProps {
  onLaunchEcosystem: () => void;
}

export function Dragon9Gateway({ onLaunchEcosystem }: Dragon9GatewayProps) {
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
        The entry point to the unified enterprise intelligence ecosystem. Build custom AI personas and deploy them directly into revenue generation.
      </p>
      
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={onLaunchEcosystem}
        className="mb-8 flex items-center justify-center gap-2 px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold transition-all shadow-[0_0_20px_rgba(59,130,246,0.3)] hover:shadow-[0_0_30px_rgba(59,130,246,0.5)]"
      >
        <span>Enter Ecosystem</span>
        <ArrowRight className="h-5 w-5" />
      </motion.button>
      
      <div className="p-4 bg-slate-900/50 border border-white/10 rounded-xl inline-block text-left text-sm font-mono text-slate-500 max-w-xl w-full">
        <div className="text-blue-400 mb-2"># System Diagnostics</div>
        <div>Gateway Status: <span className="text-emerald-400">ONLINE</span></div>
        <div>Cross-App State Sync: <span className="text-emerald-400">ACTIVE</span> (localStorage)</div>
        <div>Connected Modules: Aegis Generator, RevenueEngine AI</div>
      </div>
    </div>
  );
}
