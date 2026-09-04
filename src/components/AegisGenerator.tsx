import React, { useState, useEffect, useRef } from 'react';
import { AgentConfig, AppView } from '../types';
import { Shield, Sparkles, Save, ArrowRight, Download, Upload, FileCode2 } from 'lucide-react';
import { motion } from 'motion/react';

interface AegisGeneratorProps {
  onLaunchRevenueEngine: () => void;
  editingAgent: AgentConfig | null;
  onSaveProfile: (agent: AgentConfig) => void;
  isWorkerActive: boolean;
  setIsWorkerActive: (v: boolean) => void;
  workerLogs: {id: number, text: string, type: 'info'|'action'|'success'|'error'}[];
  setWorkerLogs: (logs: {id: number, text: string, type: 'info'|'action'|'success'|'error'}[]) => void;
  activeAgent: AgentConfig | null;
}

export function AegisGenerator({ onLaunchRevenueEngine, editingAgent, onSaveProfile, isWorkerActive, activeAgent }: AegisGeneratorProps) {
  const [agent, setAgent] = useState<Partial<AgentConfig>>({
    name: '',
    systemPrompt: '',
    persona: '',
    role: '',
    archetype: '',
  });
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    if (editingAgent) {
      setAgent(editingAgent);
    } else {
      setAgent({
        name: '',
        systemPrompt: '',
        persona: '',
        role: '',
        archetype: '',
        tools: ['search_web'],
      });
    }
  }, [editingAgent]);

  const AVAILABLE_TOOLS = [
    { id: 'search_web', label: 'Web Search (Lead Research)' },
    { id: 'send_email', label: 'Email Dispatch API' },
    { id: 'crm_writeback', label: 'CRM Writeback (Salesforce/HubSpot)' },
    { id: 'stripe_billing_event', label: 'Stripe Billing Event' }
  ];

  const handleSave = () => {
    if (!agent.name || !agent.persona) return;
    
    const config: AgentConfig = {
      id: agent.id || `agent_${Date.now()}`,
      name: agent.name,
      systemPrompt: agent.systemPrompt || 'You are an advanced enterprise sales copilot.',
      persona: agent.persona,
      createdAt: agent.createdAt || Date.now(),
      role: agent.role,
      archetype: agent.archetype,
      tools: agent.tools || [],
    };
    
    onSaveProfile(config);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    if (!agent.name) return;
    const config: AgentConfig = {
      id: agent.id || `agent_${Date.now()}`,
      name: agent.name,
      systemPrompt: agent.systemPrompt || '',
      persona: agent.persona || '',
      createdAt: agent.createdAt || Date.now(),
      role: agent.role,
      archetype: agent.archetype,
      tools: agent.tools || [],
    };
    
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(config, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `${agent.name.replace(/\s+/g, '_').toLowerCase()}_config.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const handleExportScript = () => {
    if (!agent.name) return;
    
    const scriptContent = `// Aegis Autonomous Agent Runner\n// Name: ${agent.name}\n// Archetype: ${agent.archetype || 'Custom'}\n\nimport { executeAgentLoop } from '@aegis/core';\n\nconst AGENT_CONFIG = {\n  systemPrompt: \`${agent.systemPrompt || ''}\`,\n  persona: \`${agent.persona || ''}\`,\n  tools: ${JSON.stringify(agent.tools || [])},\n};\n\nasync function start() {\n  console.log('Starting autonomous worker loop for: ${agent.name}...');\n  await executeAgentLoop(AGENT_CONFIG, {\n    intervalMs: 15000,\n    logLevel: 'debug'\n  });\n}\n\nstart();\n`;
    
    const dataStr = "data:text/javascript;charset=utf-8," + encodeURIComponent(scriptContent);
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `${agent.name.replace(/\s+/g, '_').toLowerCase()}_runner.js`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (json.name || json.systemPrompt || json.persona) {
          setAgent({
            id: json.id,
            name: json.name || '',
            systemPrompt: json.systemPrompt || '',
            persona: json.persona || '',
            createdAt: json.createdAt,
            role: json.role || '',
            archetype: json.archetype || '',
            tools: json.tools || [],
          });
        }
      } catch (err) {
        console.error("Failed to parse JSON", err);
        alert("Invalid AgentConfig JSON file");
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="max-w-4xl mx-auto py-12 px-6 pb-32">
      <div className="flex items-center gap-4 mb-8">
        <div className="p-3 bg-indigo-500/20 rounded-xl border border-indigo-500/30 shadow-[0_0_30px_rgba(99,102,241,0.2)]">
          <Shield className="h-8 w-8 text-indigo-400" />
        </div>
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-400 to-emerald-400 bg-clip-text text-transparent">
            Aegis Agent Generator
          </h1>
          <p className="text-slate-400 mt-1">Design and deploy specialized AI personas for the ecosystem.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">
          <div className="rounded-2xl border border-white/10 bg-slate-900/50 p-6 backdrop-blur-sm shadow-xl">
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2 text-slate-100">
              <Sparkles className="h-5 w-5 text-indigo-400" />
              {editingAgent ? 'Edit Agent Configuration' : 'New Agent Configuration'}
            </h2>
            
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Agent Name</label>
                <input
                  type="text"
                  value={agent.name || ''}
                  onChange={(e) => setAgent({ ...agent, name: e.target.value })}
                  placeholder="e.g. Enterprise Deal Closer V2"
                  className="w-full bg-slate-950 border border-white/10 rounded-lg px-4 py-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-2">Role (Optional)</label>
                  <input
                    type="text"
                    value={agent.role || ''}
                    onChange={(e) => setAgent({ ...agent, role: e.target.value })}
                    placeholder="e.g. Deal Strategist"
                    className="w-full bg-slate-950 border border-white/10 rounded-lg px-4 py-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-2">Archetype (Optional)</label>
                  <input
                    type="text"
                    value={agent.archetype || ''}
                    onChange={(e) => setAgent({ ...agent, archetype: e.target.value })}
                    placeholder="e.g. Sovereign Advisor"
                    className="w-full bg-slate-950 border border-white/10 rounded-lg px-4 py-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all text-sm"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <label className="block text-sm font-medium text-slate-400 mb-2">Autonomous Tools (Permissions)</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                   {AVAILABLE_TOOLS.map(tool => (
                     <label key={tool.id} className="flex items-center gap-3 p-3 rounded-lg border border-white/10 bg-slate-950 cursor-pointer hover:border-indigo-500/50 transition-colors">
                       <input type="checkbox" checked={agent.tools?.includes(tool.id) || false} onChange={(e) => {
                         const current = agent.tools || [];
                         if (e.target.checked) setAgent({...agent, tools: [...current, tool.id]});
                         else setAgent({...agent, tools: current.filter(t => t !== tool.id)});
                       }} className="accent-indigo-500" />
                       <span className="text-sm text-slate-300">{tool.label}</span>
                     </label>
                   ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">System Prompt</label>
                <textarea
                  value={agent.systemPrompt || ''}
                  onChange={(e) => setAgent({ ...agent, systemPrompt: e.target.value })}
                  placeholder="Define the core directives and boundaries..."
                  className="w-full h-32 bg-slate-950 border border-white/10 rounded-lg px-4 py-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Behavioral Persona</label>
                <textarea
                  value={agent.persona || ''}
                  onChange={(e) => setAgent({ ...agent, persona: e.target.value })}
                  placeholder="Describe tone, industry expertise, and specific sales methodologies (e.g. MEDDPICC focus)..."
                  className="w-full h-32 bg-slate-950 border border-white/10 rounded-lg px-4 py-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all resize-none"
                />
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSave}
                disabled={!agent.name || !agent.persona}
                className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_15px_rgba(99,102,241,0.2)]"
              >
                <Save className="h-4 w-4" />
                {isSaved ? 'Profile Saved!' : 'Save Agent Profile'}
              </motion.button>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <input
                  type="file"
                  accept=".json"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  className="hidden"
                />
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleImportClick}
                  className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg font-medium transition-colors border border-white/10"
                >
                  <Upload className="h-4 w-4" />
                  Import
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleExport}
                  disabled={!agent.name}
                  className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed border border-white/10"
                >
                  <Download className="h-4 w-4" />
                  Export
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleExportScript}
                  disabled={!agent.name}
                  className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed border border-white/10"
                  title="Export Standalone Node Runner"
                >
                  <FileCode2 className="h-4 w-4" />
                  Runner
                </motion.button>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-6 backdrop-blur-sm relative overflow-hidden shadow-xl">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 blur-3xl rounded-full translate-x-1/2 -translate-y-1/2"></div>
            
            <h3 className="text-lg font-semibold text-emerald-400 mb-2">Deployment Pipeline</h3>
            <p className="text-sm text-slate-400 mb-6">
              Push this agent directly into the RevenueEngine Platform for active deal analysis and copilot duties.
            </p>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                handleSave();
                onLaunchRevenueEngine();
              }}
              disabled={!agent.name || !agent.persona}
              className="w-full flex items-center justify-between px-5 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_25px_rgba(16,185,129,0.5)]"
            >
              <span>Launch in RevenueEngine</span>
              <ArrowRight className="h-5 w-5" />
            </motion.button>
          </div>
          
          <div className="rounded-2xl border border-white/5 bg-slate-900/30 p-6 shadow-xl">
             <h3 className="text-sm font-medium text-slate-400 mb-4 uppercase tracking-wider">Handoff Diagnostics</h3>
             <div className="space-y-3 font-mono text-xs text-slate-500">
               <div className="flex justify-between">
                 <span>Status:</span>
                 <span className={agent.name ? 'text-emerald-400' : 'text-amber-400'}>
                   {agent.name ? 'Ready for Handoff' : 'Pending Configuration'}
                 </span>
               </div>
               <div className="flex justify-between">
                 <span>Target:</span>
                 <span>RevenueEngine Copilot</span>
               </div>
               <div className="flex justify-between items-center">
                 <span>Worker Loop:</span>
                 {isWorkerActive ? (
                   <span className="flex items-center gap-2 text-emerald-400">
                     <span className="relative flex h-1.5 w-1.5">
                       <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                       <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                     </span>
                     Active ({activeAgent?.name || 'Unknown'})
                   </span>
                 ) : (
                   <span className="text-slate-400">Paused</span>
                 )}
               </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
