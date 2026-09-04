import React, { useState, useEffect, useRef } from 'react';
import { AgentConfig } from '../types';
import { Zap, Bot, MessageSquare, Settings2, BarChart3, AlertTriangle, Terminal, CheckCircle2, Copy, Download, RefreshCw, FileText, Mail, Send, Activity, Play, Square, DollarSign, X } from 'lucide-react';
import { EcosystemSettings } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface RevenueEngineProps {
  onEditPersona: () => void;
  activeAgent: AgentConfig | null;
  settings: EcosystemSettings;
  onUpdateSettings: (s: EcosystemSettings) => void;
}

type TabType = 'analyzer' | 'outreach' | 'worker';

export function RevenueEngine({ onEditPersona, activeAgent, settings, onUpdateSettings }: RevenueEngineProps) {
  const [activeTab, setActiveTab] = useState<TabType>('analyzer');
  
  // Analyzer State
  const [dealInput, setDealInput] = useState('');
  const [analysis, setAnalysis] = useState<{ risk: string, recommendation: string } | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Outreach State
  const [outreachForm, setOutreachForm] = useState({
    name: '',
    title: '',
    company: '',
    stage: 'Post-Discovery Follow-Up',
    notes: ''
  });
  const [outreachStatus, setOutreachStatus] = useState<'idle' | 'generating' | 'complete'>('idle');
  const [outreachSteps, setOutreachSteps] = useState<string[]>([]);
  const [outreachResult, setOutreachResult] = useState<{
    subjects: { text: string; score: string }[];
    body: string;
    insight: string;
  } | null>(null);
  const [lastGeneratedWith, setLastGeneratedWith] = useState<string | null>(null);

  // Worker Logic
  const [isWorkerActive, setIsWorkerActive] = useState(false);
  const [workerLogs, setWorkerLogs] = useState<{id: number, text: string, type: 'info'|'action'|'success'|'error'}[]>([]);
  const targetCompanyRef = useRef('Acme Corp');

  // Toast State
  const [toasts, setToasts] = useState<{id: number, title: string, message: string, type: 'success' | 'error'}[]>([]);

  const addToast = (title: string, message: string, type: 'success' | 'error') => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 5000);
  };

  useEffect(() => {
    if (!isWorkerActive || !activeAgent) return;
    
    let step = 0;
    const companies = ['Acme Corp', 'Globex', 'Soylent', 'Initech', 'Umbrella Corp'];
    
    const interval = setInterval(() => {
      if (step === 0) {
        targetCompanyRef.current = companies[Math.floor(Math.random() * companies.length)];
        setWorkerLogs(prev => [...prev.slice(-40), { id: Date.now(), text: `[Worker: ${activeAgent.name}] Ingest Stage: Scanning CRM pipeline for ${targetCompanyRef.current}...`, type: 'info' }]);
      } else if (step === 1) {
        setWorkerLogs(prev => [...prev.slice(-40), { id: Date.now(), text: `-> Analyze Stage: Evaluating MEDDPICC health and intent signals.`, type: 'action' }]);
      } else if (step === 2) {
        if (Math.random() < 0.2) {
          setWorkerLogs(prev => [...prev.slice(-40), { id: Date.now(), text: `[!] Critical Error: CRM Writeback failed (Rate Limit). Aborting cycle.`, type: 'error' }]);
          addToast('Task Failed', 'CRM API rate limit exceeded during writeback.', 'error');
          step = -1;
        } else {
          setWorkerLogs(prev => [...prev.slice(-40), { id: Date.now(), text: `-> Execute Stage: Drafting personalized outreach & flagging risks via crm_writeback.`, type: 'action' }]);
        }
      } else if (step === 3) {
        const revenue = 15.00;
        setWorkerLogs(prev => [...prev.slice(-40), { id: Date.now(), text: `-> Log Stage: Outreach queued. +$${revenue.toFixed(2)} billable value generated via stripe_billing_event.`, type: 'success' }]);
        addToast('Agent Success', `Automated outreach queued for ${targetCompanyRef.current} (+$15.00)`, 'success');
        onUpdateSettings({
          ...settings,
          dealsAudited: settings.dealsAudited + 1,
          emailsDispatched: settings.emailsDispatched + 1,
          calculatedRoi: settings.calculatedRoi + revenue
        });
      }
      
      step = (step + 1) % 4;
    }, 3000);
    
    return () => clearInterval(interval);
  }, [isWorkerActive, activeAgent, settings, onUpdateSettings]);

  // Analyzer Logic
  const handleAnalyze = () => {
    setIsAnalyzing(true);
    setTimeout(() => {
      setAnalysis({
        risk: 'High Risk in "Economic Buyer" (MEDDPICC). Buyer authority unclear based on latest notes.',
        recommendation: activeAgent 
          ? `[Applying Persona: ${activeAgent.name}] I suggest a multithreading approach. Draft an email to the VP of Sales referencing the ROI metrics we discussed with your champion.`
          : 'Standard recommendation: Attempt to schedule a follow-up call with leadership.',
      });
      setIsAnalyzing(false);
    }, 1500);
  };

  // Outreach Logic
  const handleGenerateOutreach = () => {
    if (!activeAgent) return;
    
    setOutreachStatus('generating');
    setOutreachSteps([`[Copilot: ${activeAgent.name}] -> Initializing Generator...`]);
    setOutreachResult(null);

    let stepCounter = 0;
    const steps = [
      `-> Ingesting MEDDPICC Context & Notes...`,
      `-> Calibrating Persona Tone (${activeAgent.archetype || 'Custom Specialist'})...`,
      `-> Synthesizing Deal Stage: ${outreachForm.stage}...`,
      `-> Drafting Subject Lines & Sequence Body...`
    ];

    const interval = setInterval(() => {
      if (stepCounter < steps.length) {
        setOutreachSteps(prev => [...prev, steps[stepCounter]]);
        stepCounter++;
      } else {
        clearInterval(interval);
        
        // Generate simulated response based on persona
        let body = '';
        let insight = '';
        let subjects: { text: string; score: string }[] = [];

        const isEnterprise = activeAgent.name.toLowerCase().includes('enterprise') || activeAgent.archetype?.toLowerCase().includes('sovereign');
        const isTech = activeAgent.name.toLowerCase().includes('technical') || activeAgent.archetype?.toLowerCase().includes('analytical');
        
        if (isEnterprise) {
          subjects = [
            { text: `ROI Analysis & Next Steps for ${outreachForm.company || 'your team'}`, score: '94%' },
            { text: `Mitigating deployment risks at ${outreachForm.company || 'your organization'}`, score: '88%' },
            { text: `Executive Alignment: ${outreachForm.company || 'Project'} x Our Platform`, score: '85%' }
          ];
          body = `Hi ${outreachForm.name ? outreachForm.name : '{{FirstName}}'},\n\nFollowing up on our recent discussion regarding the MEDDPICC gaps identified. I want to ensure we align tightly on the strategic ROI metrics for ${outreachForm.company ? outreachForm.company : '{{Company}}'}.\n\nGiven the current macroeconomic climate, mitigating risk while accelerating time-to-value is paramount. Let's solidify the decision criteria timelines this week.\n\nBest,\n[Your Name]`;
          insight = "Chose a direct, authoritative tone focusing on risk mitigation and executive ROI to drive urgency.";
        } else if (isTech) {
          subjects = [
            { text: `Technical Architecture Review - ${outreachForm.company || 'Follow-up'}`, score: '91%' },
            { text: `Security Compliance & POC Benchmarks`, score: '87%' },
            { text: `Addressing Integration Workflows`, score: '82%' }
          ];
          body = `Hi ${outreachForm.name ? outreachForm.name : '{{FirstName}}'},\n\nFollowing our technical discovery, I've mapped out how our API endpoints will interface securely with ${outreachForm.company ? outreachForm.company : '{{Company}}'}'s existing stack.\n\nI've attached the sandbox documentation and the security compliance checklist (SOC2 Type II). Let's review the POC benchmarks on our next sync to ensure data flow integrity.\n\nBest,\n[Your Name]`;
          insight = "Emphasized technical precision, architecture integration, and compliance to build trust with technical stakeholders.";
        } else {
          subjects = [
            { text: `Strategic Vision for ${outreachForm.company || 'your team'}`, score: '89%' },
            { text: `Collaborative Roadmap: Next Steps`, score: '86%' },
            { text: `Re: Our discussion on strategic alignment`, score: '81%' }
          ];
          body = `Hi ${outreachForm.name ? outreachForm.name : '{{FirstName}}'},\n\nI really enjoyed our conversation about the vision for ${outreachForm.company ? outreachForm.company : '{{Company}}'}.\n\nI've been thinking about how we can collaboratively build a roadmap that aligns with your strategic goals for this quarter. Let's partner closely to make this a reality.\n\nBest,\n[Your Name]`;
          insight = "Adopted a collaborative, engaging tone focused on long-term vision and peer-level strategic alignment.";
        }

        setOutreachResult({ subjects, body, insight });
        setLastGeneratedWith(activeAgent.id);
        setOutreachStatus('complete');
      }
    }, 600);
  };

  const handleExportOutreach = () => {
    if (!outreachResult) return;
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(outreachResult, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `outreach_sequence.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const handleCopyToClipboard = () => {
    if (outreachResult) {
      navigator.clipboard.writeText(outreachResult.body);
      alert('Draft copied to clipboard!');
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-8 px-6 flex flex-col md:flex-row gap-6 h-[calc(100vh-4rem)]">
      {/* Sidebar navigation for RevenueEngine */}
      <div className="w-64 shrink-0 flex flex-col gap-2">
        <div className="px-4 py-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl mb-4 flex items-center gap-3 shadow-[0_0_15px_rgba(16,185,129,0.1)]">
          <Zap className="h-6 w-6 text-emerald-400" />
          <span className="font-bold text-slate-100 text-lg tracking-tight">RevenueEngine</span>
        </div>
        
        <button 
          onClick={() => setActiveTab('analyzer')}
          className={`flex items-center gap-3 px-4 py-2.5 rounded-lg font-medium transition-colors ${
            activeTab === 'analyzer' ? 'bg-white/10 text-slate-200' : 'hover:bg-white/5 text-slate-400'
          }`}
        >
          <BarChart3 className="h-5 w-5" /> Deal Analyzer
        </button>
        <button 
          onClick={() => setActiveTab('outreach')}
          className={`flex items-center gap-3 px-4 py-2.5 rounded-lg font-medium transition-colors ${
            activeTab === 'outreach' ? 'bg-white/10 text-slate-200' : 'hover:bg-white/5 text-slate-400'
          }`}
        >
          <Mail className="h-5 w-5" /> Outreach Generator
        </button>
        <button 
          onClick={() => setActiveTab('worker')}
          className={`flex items-center gap-3 px-4 py-2.5 rounded-lg font-medium transition-colors ${
            activeTab === 'worker' ? 'bg-indigo-500/10 text-indigo-300' : 'hover:bg-white/5 text-slate-400'
          }`}
        >
          <Activity className="h-5 w-5" /> Autonomous Worker
        </button>
        
        <div className="mt-auto border-t border-white/10 pt-4">
          <div className="px-4 py-3 rounded-xl border border-slate-700 bg-slate-800/50">
            <div className="flex items-center gap-2 mb-3 text-sm font-medium text-slate-300">
              <Bot className="h-4 w-4 text-emerald-400" />
              Copilot Settings
            </div>
            {activeAgent ? (
              <div className="space-y-3">
                <div className="text-xs text-slate-400">
                  <span className="block text-slate-500 mb-0.5">Active Persona</span>
                  <span className="text-emerald-300 font-medium truncate block">{activeAgent.name}</span>
                </div>
                <button 
                  onClick={onEditPersona}
                  className="w-full flex items-center justify-center gap-2 px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs rounded transition-colors"
                >
                  <Settings2 className="h-3 w-3" />
                  Edit in Aegis Generator
                </button>
              </div>
            ) : (
              <div className="text-xs text-slate-400 space-y-3">
                <p>No active custom agent detected.</p>
                <button 
                  onClick={onEditPersona}
                  className="w-full flex items-center justify-center gap-2 px-3 py-1.5 bg-indigo-500/20 text-indigo-300 hover:bg-indigo-500/30 text-xs rounded transition-colors border border-indigo-500/30"
                >
                  <Bot className="h-3 w-3" />
                  Select Agent in Roster
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col gap-6">
        {/* Monetization Dashboard Widget */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-slate-900/50 border border-white/10 rounded-xl p-4 flex items-center justify-between backdrop-blur-sm shadow-lg">
            <div>
              <p className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-1">Deals Audited</p>
              <p className="text-2xl font-bold text-slate-100">{settings.dealsAudited.toLocaleString()}</p>
            </div>
            <div className="h-10 w-10 rounded-full bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
              <BarChart3 className="h-5 w-5 text-emerald-400" />
            </div>
          </div>
          <div className="bg-slate-900/50 border border-white/10 rounded-xl p-4 flex items-center justify-between backdrop-blur-sm shadow-lg">
            <div>
              <p className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-1">Emails Dispatched</p>
              <p className="text-2xl font-bold text-slate-100">{settings.emailsDispatched.toLocaleString()}</p>
            </div>
            <div className="h-10 w-10 rounded-full bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
              <Mail className="h-5 w-5 text-blue-400" />
            </div>
          </div>
          <div className="bg-indigo-900/40 border border-indigo-500/30 rounded-xl p-4 flex items-center justify-between backdrop-blur-sm shadow-lg">
            <div>
              <p className="text-indigo-300 text-xs font-medium uppercase tracking-wider mb-1">Calculated Client ROI</p>
              <p className="text-2xl font-bold text-emerald-400">${settings.calculatedRoi.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
            </div>
            <div className="h-10 w-10 rounded-full bg-emerald-500/20 flex items-center justify-center border border-emerald-500/40">
              <DollarSign className="h-5 w-5 text-emerald-400" />
            </div>
          </div>
        </div>

        <div className="flex-1 rounded-2xl border border-white/10 bg-slate-900/50 backdrop-blur-sm flex flex-col overflow-hidden shadow-2xl">
        
        {/* Deal Analyzer Tab */}
        {activeTab === 'analyzer' && (
          <>
            <div className="p-6 border-b border-white/10 flex items-center justify-between bg-slate-900/80">
              <div>
                <h2 className="text-xl font-bold text-slate-100">Deal Analyzer</h2>
                <p className="text-sm text-slate-400">AI-powered MEDDPICC risk assessment</p>
              </div>
            </div>

            <div className="p-6 flex-1 overflow-y-auto">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full">
                <div className="flex flex-col h-full">
                  <label className="block text-sm font-medium text-slate-400 mb-2">Recent Call Notes / Deal Context</label>
                  <textarea
                    value={dealInput}
                    onChange={(e) => setDealInput(e.target.value)}
                    placeholder="Paste transcript or notes here..."
                    className="flex-1 bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all resize-none"
                  />
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleAnalyze}
                    disabled={!dealInput.trim() || isAnalyzing}
                    className="mt-4 w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-medium transition-colors disabled:opacity-50"
                  >
                    {isAnalyzing ? 'Analyzing context...' : 'Run Copilot Analysis'}
                  </motion.button>
                </div>

                <div className="flex flex-col h-full">
                  <label className="block text-sm font-medium text-slate-400 mb-2">Analysis Results</label>
                  <div className="flex-1 bg-slate-950/50 border border-white/5 rounded-xl p-6 relative overflow-hidden">
                    {!analysis && !isAnalyzing && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500">
                        <Bot className="h-12 w-12 mb-3 opacity-20" />
                        <p>Waiting for context to analyze...</p>
                      </div>
                    )}
                    
                    {isAnalyzing && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-emerald-400/80">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500 mb-4"></div>
                        <p className="animate-pulse">Consulting persona framework...</p>
                      </div>
                    )}

                    {analysis && !isAnalyzing && (
                      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="p-4 rounded-xl border border-amber-500/20 bg-amber-500/5">
                          <h4 className="flex items-center gap-2 text-amber-400 font-medium mb-2">
                            <AlertTriangle className="h-4 w-4" />
                            MEDDPICC Risk Identified
                          </h4>
                          <p className="text-slate-300 text-sm leading-relaxed">{analysis.risk}</p>
                        </div>

                        <div className="p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5">
                          <h4 className="flex items-center gap-2 text-emerald-400 font-medium mb-2">
                            <Bot className="h-4 w-4" />
                            Copilot Recommendation
                            {activeAgent && <span className="ml-2 px-2 py-0.5 rounded-full bg-emerald-500/20 text-[10px] text-emerald-300 border border-emerald-500/30">{activeAgent.name}</span>}
                          </h4>
                          <p className="text-slate-300 text-sm leading-relaxed">{analysis.recommendation}</p>
                        </div>
                        
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => {
                            setOutreachForm({ ...outreachForm, notes: analysis.risk });
                            setActiveTab('outreach');
                          }}
                          className="w-full mt-4 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(99,102,241,0.2)]"
                        >
                          <Mail className="h-4 w-4" />
                          Draft Outreach Sequence →
                        </motion.button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* Outreach Generator Tab */}
        {activeTab === 'outreach' && (
          <>
            <div className="p-6 border-b border-white/10 flex items-center justify-between bg-slate-900/80">
              <div>
                <h2 className="text-xl font-bold text-slate-100">Outreach Generator</h2>
                <p className="text-sm text-slate-400">Synthesize context into personalized sequences</p>
              </div>
            </div>

            <div className="p-6 flex-1 overflow-y-auto">
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 h-full">
                
                {/* Left: Input Form */}
                <div className="flex flex-col space-y-5">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-400 mb-2">Prospect Name</label>
                      <input
                        type="text"
                        value={outreachForm.name}
                        onChange={e => setOutreachForm({...outreachForm, name: e.target.value})}
                        className="w-full bg-slate-950 border border-white/10 rounded-lg px-4 py-2.5 text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                        placeholder="e.g. Jane Doe"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-400 mb-2">Job Title</label>
                      <input
                        type="text"
                        value={outreachForm.title}
                        onChange={e => setOutreachForm({...outreachForm, title: e.target.value})}
                        className="w-full bg-slate-950 border border-white/10 rounded-lg px-4 py-2.5 text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                        placeholder="e.g. CTO"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-2">Company Name</label>
                    <input
                      type="text"
                      value={outreachForm.company}
                      onChange={e => setOutreachForm({...outreachForm, company: e.target.value})}
                      className="w-full bg-slate-950 border border-white/10 rounded-lg px-4 py-2.5 text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                      placeholder="e.g. Acme Corp"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-2">Deal Stage Trigger</label>
                    <select
                      value={outreachForm.stage}
                      onChange={e => setOutreachForm({...outreachForm, stage: e.target.value})}
                      className="w-full bg-slate-950 border border-white/10 rounded-lg px-4 py-2.5 text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 appearance-none"
                    >
                      <option>Post-Discovery Follow-Up</option>
                      <option>MEDDPICC Gap Resolution</option>
                      <option>Pricing & Contract Nudge</option>
                      <option>Re-Engagement / Cold Deal Revival</option>
                    </select>
                  </div>

                  <div className="flex-1 flex flex-col min-h-[200px]">
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-sm font-medium text-slate-400">Key Discussion Notes / Gaps</label>
                      <button 
                        onClick={() => setOutreachForm({...outreachForm, notes: dealInput})}
                        className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
                      >
                        <FileText className="h-3 w-3" /> Import from Analyzer
                      </button>
                    </div>
                    <textarea
                      value={outreachForm.notes}
                      onChange={e => setOutreachForm({...outreachForm, notes: e.target.value})}
                      className="flex-1 bg-slate-950 border border-white/10 rounded-lg px-4 py-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 resize-none"
                      placeholder="Summarize the core issues, open questions, or MEDDPICC gaps..."
                    />
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleGenerateOutreach}
                    disabled={outreachStatus === 'generating' || !activeAgent}
                    className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-medium transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(16,185,129,0.2)]"
                  >
                    <Send className="h-5 w-5" />
                    Generate Sequence with Active Copilot
                  </motion.button>
                </div>

                {/* Right: Terminal & Output */}
                <div className="flex flex-col h-full bg-slate-950/80 rounded-2xl border border-white/10 overflow-hidden relative">
                  
                  {/* Idle State */}
                  {outreachStatus === 'idle' && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 p-8 text-center">
                      <Terminal className="h-12 w-12 mb-4 opacity-20" />
                      <p>Ready to synthesize outreach sequence based on the active Copilot's persona.</p>
                    </div>
                  )}

                  {/* Generating State (Terminal) */}
                  {outreachStatus === 'generating' && (
                    <div className="p-6 font-mono text-sm text-emerald-400/90 h-full">
                      <div className="flex items-center gap-2 mb-4 border-b border-emerald-500/20 pb-4">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-emerald-500"></div>
                        <span>Synthesis Engine Active</span>
                      </div>
                      <div className="space-y-2">
                        {outreachSteps.map((step, i) => (
                          <div key={i} className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                            {step}
                          </div>
                        ))}
                        <div className="animate-pulse opacity-70">_</div>
                      </div>
                    </div>
                  )}

                  {/* Complete State */}
                  {outreachStatus === 'complete' && outreachResult && (
                    <div className="flex flex-col h-full animate-in fade-in duration-500 overflow-y-auto">
                      
                      {/* Hot-Swap Reactivity Banner */}
                      {lastGeneratedWith !== activeAgent?.id && (
                        <div className="bg-indigo-500/20 border-b border-indigo-500/30 p-3 flex flex-col sm:flex-row items-center justify-between gap-3 sticky top-0 z-10 backdrop-blur-md">
                          <div className="flex items-center gap-2 text-indigo-200 text-sm">
                            <RefreshCw className="h-4 w-4" />
                            Copilot changed to <strong>{activeAgent?.name}</strong>.
                          </div>
                          <button 
                            onClick={handleGenerateOutreach}
                            className="px-3 py-1.5 bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-bold rounded-lg transition-colors whitespace-nowrap"
                          >
                            Regenerate Sequence
                          </button>
                        </div>
                      )}

                      <div className="p-6 space-y-6">
                        {/* Persona Insight Callout */}
                        <div className="p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 flex gap-3 items-start">
                          <Bot className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                          <div>
                            <div className="text-emerald-400 font-medium text-sm mb-1">Copilot Insight ({activeAgent?.name})</div>
                            <div className="text-slate-300 text-sm leading-relaxed">{outreachResult.insight}</div>
                          </div>
                        </div>

                        {/* Subject Lines */}
                        <div>
                          <h3 className="text-sm font-medium text-slate-400 mb-3 uppercase tracking-wider">Subject Line Candidates</h3>
                          <div className="space-y-2">
                            {outreachResult.subjects.map((sub, i) => (
                              <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/5 hover:border-emerald-500/30 transition-colors cursor-pointer group">
                                <span className="text-slate-200 font-medium text-sm group-hover:text-emerald-300 transition-colors">{sub.text}</span>
                                <span className="px-2 py-1 rounded bg-emerald-500/20 text-emerald-400 text-xs font-mono">{sub.score}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Email Body */}
                        <div className="flex-1 flex flex-col min-h-[300px]">
                          <div className="flex items-center justify-between mb-3">
                            <h3 className="text-sm font-medium text-slate-400 uppercase tracking-wider">Email Body</h3>
                            <div className="flex items-center gap-2">
                              <button onClick={handleCopyToClipboard} className="p-1.5 text-slate-400 hover:text-white bg-white/5 rounded-md transition-colors" title="Copy to Clipboard">
                                <Copy className="h-4 w-4" />
                              </button>
                              <button onClick={handleExportOutreach} className="p-1.5 text-slate-400 hover:text-white bg-white/5 rounded-md transition-colors" title="Export Spec">
                                <Download className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                          <textarea
                            value={outreachResult.body}
                            onChange={(e) => setOutreachResult({...outreachResult, body: e.target.value})}
                            className="flex-1 w-full bg-slate-900 border border-white/10 rounded-xl p-4 text-slate-300 font-sans leading-relaxed focus:outline-none focus:ring-2 focus:ring-emerald-500/50 resize-none"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}

        {/* Autonomous Worker Tab */}
        {activeTab === 'worker' && (
          <>
            <div className="p-6 border-b border-white/10 flex items-center justify-between bg-slate-900/80">
              <div>
                <h2 className="text-xl font-bold text-indigo-300 flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Agent Worker Mode
                </h2>
                <p className="text-sm text-slate-400">Automated background execution cycle and monetization stream</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <span className={isWorkerActive ? 'text-emerald-400' : 'text-slate-400'}>
                    {isWorkerActive ? 'System Active' : 'System Paused'}
                  </span>
                </div>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setIsWorkerActive(!isWorkerActive)}
                  disabled={!activeAgent}
                  className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold transition-all ${isWorkerActive ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30 border border-red-500/30' : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_0_20px_rgba(16,185,129,0.3)]'}`}
                >
                  {isWorkerActive ? <><Square className="h-4 w-4 fill-current" /> Halt Execution</> : <><Play className="h-4 w-4 fill-current" /> Engage Worker</>}
                </motion.button>
              </div>
            </div>
            <div className="flex-1 p-6 bg-black/40 overflow-hidden flex flex-col">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-mono text-slate-500">Agent Revenue & Activity Terminal</h3>
                {isWorkerActive && (
                  <span className="flex items-center gap-2 text-xs font-mono text-emerald-500">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                    Live Stream
                  </span>
                )}
              </div>
              <div className="flex-1 rounded-xl border border-white/10 bg-slate-950 p-4 font-mono text-sm overflow-y-auto space-y-2">
                {workerLogs.length === 0 ? (
                  <div className="text-slate-600 h-full flex items-center justify-center">
                    System idle. Engage worker to commence background execution cycle.
                  </div>
                ) : (
                  workerLogs.map(log => (
                    <div key={log.id} className={`animate-in fade-in slide-in-from-bottom-1 ${
                      log.type === 'success' ? 'text-emerald-400' :
                      log.type === 'error' ? 'text-red-400' :
                      log.type === 'action' ? 'text-indigo-300' :
                      'text-slate-400'
                    }`}>
                      {log.text}
                    </div>
                  ))
                )}
              </div>
            </div>
          </>
        )}
      </div>
      </div>

      {/* Toast Notification Container */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 pointer-events-none">
        <AnimatePresence>
          {toasts.map(toast => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 50, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
              className={`pointer-events-auto flex items-start gap-3 p-4 rounded-xl shadow-2xl border backdrop-blur-md w-80 ${
                toast.type === 'success' 
                  ? 'bg-emerald-950/80 border-emerald-500/30 text-emerald-200' 
                  : 'bg-red-950/80 border-red-500/30 text-red-200'
              }`}
            >
              {toast.type === 'success' ? <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" /> : <AlertTriangle className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />}
              <div className="flex-1">
                <h4 className={`text-sm font-bold ${toast.type === 'success' ? 'text-emerald-400' : 'text-red-400'}`}>{toast.title}</h4>
                <p className="text-xs mt-1 opacity-90">{toast.message}</p>
              </div>
              <button onClick={() => setToasts(prev => prev.filter(t => t.id !== toast.id))} className="shrink-0 opacity-50 hover:opacity-100 transition-opacity">
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

    </div>
  );
}
