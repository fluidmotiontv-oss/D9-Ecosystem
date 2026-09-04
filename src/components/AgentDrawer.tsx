import React from 'react';
import { AgentConfig } from '../types';
import { Bot, X, Plus, Play, Download, Trash2, Edit2, ShieldAlert } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AgentDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  profiles: AgentConfig[];
  activeAgentId?: string;
  onActivate: (agent: AgentConfig) => void;
  onEdit: (agent: AgentConfig) => void;
  onDelete: (id: string) => void;
  onCreateNew: () => void;
}

export function AgentDrawer({
  isOpen,
  onClose,
  profiles,
  activeAgentId,
  onActivate,
  onEdit,
  onDelete,
  onCreateNew
}: AgentDrawerProps) {
  
  const handleExport = (agent: AgentConfig) => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(agent, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `${agent.name.replace(/\s+/g, '_').toLowerCase()}_config.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm"
          />
          
          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 z-50 h-full w-full max-w-md bg-slate-900/95 border-l border-indigo-500/20 shadow-[-10px_0_30px_rgba(99,102,241,0.1)] backdrop-blur-xl flex flex-col"
          >
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-500/20 rounded-lg border border-indigo-500/30">
                  <Bot className="h-5 w-5 text-indigo-400" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-100">Agent Roster</h2>
                  <p className="text-xs text-slate-400">Manage Aegis Copilot Profiles</p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-full transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-4 border-b border-white/10">
              <button
                onClick={onCreateNew}
                className="w-full flex items-center justify-center gap-2 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-medium transition-colors shadow-[0_0_15px_rgba(99,102,241,0.3)]"
              >
                <Plus className="h-4 w-4" />
                Create New Agent
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {profiles.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-slate-500 p-6 text-center">
                  <ShieldAlert className="h-12 w-12 mb-4 opacity-20" />
                  <p>No agent profiles stored in the roster.</p>
                </div>
              ) : (
                profiles.map(profile => {
                  const isActive = profile.id === activeAgentId;
                  
                  return (
                    <div 
                      key={profile.id}
                      className={`relative rounded-xl border p-4 transition-all ${
                        isActive 
                          ? 'bg-indigo-500/10 border-indigo-500/40 shadow-[0_0_20px_rgba(99,102,241,0.15)]' 
                          : 'bg-slate-950/50 border-white/10 hover:border-white/20'
                      }`}
                    >
                      {isActive && (
                        <div className="absolute top-0 right-4 -translate-y-1/2 flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-500 text-white text-[10px] font-bold tracking-wide border border-indigo-400 uppercase">
                          <span className="relative flex h-1.5 w-1.5">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-white"></span>
                          </span>
                          Active Copilot
                        </div>
                      )}
                      
                      <div className="mb-3">
                        <h3 className="text-base font-bold text-slate-100">{profile.name}</h3>
                        <div className="flex flex-wrap gap-2 mt-2">
                          <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-xs font-medium border border-white/5">
                            {profile.role || 'Custom Agent'}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 text-xs font-medium border border-indigo-500/20">
                            {profile.archetype || 'Specialist'}
                          </span>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2 mt-4 pt-4 border-t border-white/10">
                        <button
                          onClick={() => onActivate(profile)}
                          disabled={isActive}
                          className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                            isActive 
                              ? 'bg-indigo-500/20 text-indigo-400 cursor-default border border-indigo-500/30' 
                              : 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 border border-emerald-500/30'
                          }`}
                        >
                          <Play className="h-3 w-3" />
                          {isActive ? 'Active' : 'Activate'}
                        </button>
                        
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => onEdit(profile)}
                            title="Edit Profile"
                            className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleExport(profile)}
                            title="Export JSON"
                            className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                          >
                            <Download className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => onDelete(profile.id)}
                            title="Delete Profile"
                            className="p-1.5 rounded-md text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
