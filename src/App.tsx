import React, { useState, useEffect, useRef } from 'react';
import { AppView, AgentConfig } from './types';
import { Header } from './components/Header';
import { AegisGenerator } from './components/AegisGenerator';
import { RevenueEngine } from './components/RevenueEngine';
import { Dragon9Gateway } from './components/Dragon9Gateway';
import { AgentDrawer } from './components/AgentDrawer';
import { SettingsModal } from './components/SettingsModal';
import { DEFAULT_AGENTS } from './lib/agents';
import { EcosystemSettings } from './types';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [currentView, setCurrentView] = useState<AppView>('dragon9');
  const [activeAgent, setActiveAgent] = useState<AgentConfig | null>(null);
  const [profiles, setProfiles] = useState<AgentConfig[]>([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [editingAgent, setEditingAgent] = useState<AgentConfig | null>(null);
  const [settings, setSettings] = useState<EcosystemSettings>({
    dealsAudited: 0,
    emailsDispatched: 0,
    calculatedRoi: 0
  });

  const loadData = () => {
    let savedProfiles = localStorage.getItem('aegis_agent_profiles');
    if (!savedProfiles) {
      savedProfiles = JSON.stringify(DEFAULT_AGENTS);
      localStorage.setItem('aegis_agent_profiles', savedProfiles);
    }
    setProfiles(JSON.parse(savedProfiles));

    const savedActive = localStorage.getItem('aegis_active_agent');
    if (savedActive) {
      try {
        setActiveAgent(JSON.parse(savedActive));
      } catch (e) {
        console.error("Failed to parse active agent", e);
      }
    } else {
      // Auto-activate the first profile if no active agent exists
      const parsedProfiles = JSON.parse(savedProfiles);
      if (parsedProfiles.length > 0) {
        setActiveAgent(parsedProfiles[0]);
        localStorage.setItem('aegis_active_agent', JSON.stringify(parsedProfiles[0]));
      }
    }

    const savedSettings = localStorage.getItem('ecosystem_settings');
    if (savedSettings) {
      try {
        setSettings(JSON.parse(savedSettings));
      } catch (e) {
        console.error('Failed to parse settings', e);
      }
    }
  };

  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    loadData();

    const handleSwap = () => loadData();
    window.addEventListener('aegis_agent_swapped', handleSwap);
    window.addEventListener('ecosystem_state_updated', handleSwap);
    window.addEventListener('storage', loadData);
    
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({
        x: e.clientX / window.innerWidth,
        y: e.clientY / window.innerHeight,
      });
    };
    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      window.removeEventListener('aegis_agent_swapped', handleSwap);
      window.removeEventListener('ecosystem_state_updated', handleSwap);
      window.removeEventListener('storage', loadData);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  // Handle URL parameters for simulated handoffs
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const view = params.get('view') as AppView;
    if (view && ['aegis', 'revenue_engine', 'dragon9'].includes(view)) {
      setCurrentView(view);
    }
  }, []);

  const handleViewChange = (view: AppView) => {
    setCurrentView(view);
    const newUrl = new URL(window.location.href);
    newUrl.searchParams.set('view', view);
    
    if (view === 'revenue_engine' && activeAgent) {
      newUrl.searchParams.set('agent_id', activeAgent.id);
      newUrl.searchParams.set('user_status', 'dragon9');
    }
    window.history.pushState({}, '', newUrl);
  };

  const handleActivateAgent = (agent: AgentConfig) => {
    localStorage.setItem('aegis_active_agent', JSON.stringify(agent));
    window.dispatchEvent(new Event('aegis_agent_swapped'));
    window.dispatchEvent(new Event('ecosystem_state_updated'));
  };

  const handleSaveProfile = (agent: AgentConfig) => {
    let updatedProfiles = [...profiles];
    const existingIndex = updatedProfiles.findIndex(p => p.id === agent.id);
    
    if (existingIndex >= 0) {
      updatedProfiles[existingIndex] = agent;
    } else {
      updatedProfiles.push(agent);
    }
    
    localStorage.setItem('aegis_agent_profiles', JSON.stringify(updatedProfiles));
    setProfiles(updatedProfiles);
    window.dispatchEvent(new Event('ecosystem_state_updated'));
    
    // Auto-activate if it's new or was already the active one
    if (existingIndex < 0 || activeAgent?.id === agent.id) {
      handleActivateAgent(agent);
    }
  };

  const handleDeleteProfile = (id: string) => {
    const updatedProfiles = profiles.filter(p => p.id !== id);
    localStorage.setItem('aegis_agent_profiles', JSON.stringify(updatedProfiles));
    setProfiles(updatedProfiles);
    window.dispatchEvent(new Event('ecosystem_state_updated'));
    
    if (activeAgent?.id === id) {
      if (updatedProfiles.length > 0) {
        handleActivateAgent(updatedProfiles[0]);
      } else {
        localStorage.removeItem('aegis_active_agent');
        setActiveAgent(null);
        window.dispatchEvent(new Event('aegis_agent_swapped'));
        window.dispatchEvent(new Event('ecosystem_state_updated'));
      }
    }
  };

  const handleEditProfile = (agent: AgentConfig) => {
    setEditingAgent(agent);
    setCurrentView('aegis');
    setIsDrawerOpen(false);
  };

  const handleCreateNewProfile = () => {
    setEditingAgent(null);
    setCurrentView('aegis');
    setIsDrawerOpen(false);
  };

  const handleUpdateSettings = (newSettings: EcosystemSettings) => {
    setSettings(newSettings);
    localStorage.setItem('ecosystem_settings', JSON.stringify(newSettings));
    window.dispatchEvent(new Event('ecosystem_state_updated'));
  };

  const [isWorkerActive, setIsWorkerActive] = useState(false);
  const [workerLogs, setWorkerLogs] = useState<{id: number, text: string, type: 'info'|'action'|'success'|'error'}[]>([]);
  const targetCompanyRef = useRef('Acme Corp');
  const targetDealSizeRef = useRef(450000);

  useEffect(() => {
    if (!isWorkerActive || !activeAgent) return;
    
    let step = 0;
    const companies = ['Acme Corp', 'Globex', 'Soylent', 'Initech', 'Umbrella Corp', 'Starlight Health'];
    
    const getTimestamp = () => {
      const now = new Date();
      return `[${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}]`;
    };
    
    setWorkerLogs(prev => [...prev.slice(-40), { id: Date.now(), text: `${getTimestamp()} [WORKER INIT] Worker engine engaged for active persona: ${activeAgent.name}`, type: 'info' }]);

    const interval = setInterval(() => {
      const ts = getTimestamp();
      
      if (step === 0) {
        targetCompanyRef.current = companies[Math.floor(Math.random() * companies.length)];
        targetDealSizeRef.current = Math.floor(Math.random() * 500000) + 50000;
        const formattedSize = targetDealSizeRef.current.toLocaleString();
        setWorkerLogs(prev => [...prev.slice(-40), { id: Date.now(), text: `${ts} [CRM SYNC] Ingesting deal record: ${targetCompanyRef.current} ($${formattedSize}) -> Checking MEDDPICC schema...`, type: 'info' }]);
      } else if (step === 1) {
        setWorkerLogs(prev => [...prev.slice(-40), { id: Date.now(), text: `${ts} [RISK AUDIT] GAP DETECTED: Economic Buyer unconfirmed. Calculating mitigation strategy...`, type: 'error' }]);
      } else if (step === 2) {
        setWorkerLogs(prev => [...prev.slice(-40), { id: Date.now(), text: `${ts} [OUTREACH GENERATOR] ${activeAgent.name} drafting executive ROI nudge for ${targetCompanyRef.current}...`, type: 'action' }]);
      } else if (step === 3) {
        const revenue = Math.floor(Math.random() * (450 - 150 + 1)) + 150;
        setWorkerLogs(prev => [...prev.slice(-40), { id: Date.now(), text: `${ts} [API DISPATCH] Email queued via Resend API -> Deals Audited: +1 | Client ROI: +$${revenue.toFixed(2)}`, type: 'success' }]);
        
        // Use a functional update to avoid stale settings in closure
        setSettings(prevSettings => {
          const newSettings = {
            ...prevSettings,
            dealsAudited: prevSettings.dealsAudited + 1,
            emailsDispatched: prevSettings.emailsDispatched + 1,
            calculatedRoi: prevSettings.calculatedRoi + revenue
          };
          localStorage.setItem('ecosystem_settings', JSON.stringify(newSettings));
          return newSettings;
        });
      }
      
      step = (step + 1) % 4;
    }, 3000);
    
    return () => clearInterval(interval);
  }, [isWorkerActive, activeAgent]);

  const transitionProps = {
    initial: { opacity: 0, y: 15 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -15 },
    transition: { type: "spring", mass: 0.8, stiffness: 120, damping: 14 }
  };

  return (
    <div className="flex flex-col min-h-screen relative overflow-hidden bg-slate-950">
      <motion.div 
        animate={{ 
          x: (mousePos.x - 0.5) * 100,
          y: (mousePos.y - 0.5) * 100
        }}
        transition={{ type: "spring", stiffness: 50, damping: 20 }}
        className="fixed top-0 left-1/4 w-[500px] h-[500px] bg-indigo-500/15 rounded-full blur-[100px] pointer-events-none"
      />
      <motion.div 
        animate={{ 
          x: (mousePos.x - 0.5) * -100,
          y: (mousePos.y - 0.5) * -100
        }}
        transition={{ type: "spring", stiffness: 50, damping: 20 }}
        className="fixed bottom-0 right-1/4 w-[600px] h-[600px] bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none"
      />
      
      <Header 
        currentView={currentView} 
        onViewChange={handleViewChange} 
        activeAgentName={activeAgent?.name}
        onToggleDrawer={() => setIsDrawerOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />
      
      <main className="flex-1 relative z-10 flex flex-col">
        <AnimatePresence mode="wait">
          {currentView === 'dragon9' && (
            <motion.div key="dragon9" {...transitionProps} className="flex-1">
              <Dragon9Gateway onLaunchEcosystem={() => handleViewChange('aegis')} />
            </motion.div>
          )}
          
          {currentView === 'aegis' && (
            <motion.div key="aegis" {...transitionProps} className="flex-1">
              <AegisGenerator 
                onLaunchRevenueEngine={() => handleViewChange('revenue_engine')}
                editingAgent={editingAgent}
                onSaveProfile={handleSaveProfile}
                isWorkerActive={isWorkerActive}
                setIsWorkerActive={setIsWorkerActive}
                workerLogs={workerLogs}
                setWorkerLogs={setWorkerLogs}
                activeAgent={activeAgent}
              />
            </motion.div>
          )}
          
          {currentView === 'revenue_engine' && (
            <motion.div key="revenue_engine" {...transitionProps} className="flex-1 flex flex-col p-6">
              <RevenueEngine 
                activeAgent={activeAgent}
                settings={settings}
                onUpdateSettings={handleUpdateSettings}
                onEditPersona={() => {
                  if (activeAgent) handleEditProfile(activeAgent);
                  else handleCreateNewProfile();
                }}
                isWorkerActive={isWorkerActive}
                setIsWorkerActive={setIsWorkerActive}
                workerLogs={workerLogs}
                setWorkerLogs={setWorkerLogs}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <AgentDrawer 
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        profiles={profiles}
        activeAgentId={activeAgent?.id}
        onActivate={handleActivateAgent}
        onEdit={handleEditProfile}
        onDelete={handleDeleteProfile}
        onCreateNew={handleCreateNewProfile}
      />

      <SettingsModal 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onSave={handleUpdateSettings}
      />
    </div>
  );
}
