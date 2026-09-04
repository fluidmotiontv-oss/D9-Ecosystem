import React from 'react';
import { EcosystemSettings } from '../types';
import { Key, X, Shield, CreditCard, Save } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: EcosystemSettings;
  onSave: (settings: EcosystemSettings) => void;
}

export function SettingsModal({ isOpen, onClose, settings, onSave }: SettingsModalProps) {
  const [localSettings, setLocalSettings] = React.useState(settings);

  React.useEffect(() => {
    setLocalSettings(settings);
  }, [settings, isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    onSave(localSettings);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-slate-900 rounded-2xl border border-white/10 shadow-2xl overflow-hidden">
        <div className="p-6 border-b border-white/10 flex items-center justify-between bg-slate-950/50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-500/20 rounded-lg border border-indigo-500/30">
              <Key className="h-5 w-5 text-indigo-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-100">Commercial Licensing & API Setup</h2>
              <p className="text-xs text-slate-400">Configure keys for autonomous agent execution</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>
        
        <div className="p-6 space-y-6">
          <div className="space-y-4">
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-slate-300 mb-2">
                <Shield className="h-4 w-4 text-slate-500" />
                Gemini API Key
              </label>
              <input
                type="password"
                value={localSettings.geminiKey || ''}
                onChange={e => setLocalSettings({...localSettings, geminiKey: e.target.value})}
                placeholder="AIzaSy..."
                className="w-full bg-slate-950 border border-white/10 rounded-lg px-4 py-2.5 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
              />
            </div>
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-slate-300 mb-2">
                <Shield className="h-4 w-4 text-slate-500" />
                OpenAI API Key
              </label>
              <input
                type="password"
                value={localSettings.openAiKey || ''}
                onChange={e => setLocalSettings({...localSettings, openAiKey: e.target.value})}
                placeholder="sk-..."
                className="w-full bg-slate-950 border border-white/10 rounded-lg px-4 py-2.5 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
              />
            </div>
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-slate-300 mb-2">
                <CreditCard className="h-4 w-4 text-slate-500" />
                Platform Client License Key
              </label>
              <input
                type="text"
                value={localSettings.licenseKey || ''}
                onChange={e => setLocalSettings({...localSettings, licenseKey: e.target.value})}
                placeholder="XXXX-XXXX-XXXX-XXXX"
                className="w-full bg-slate-950 border border-white/10 rounded-lg px-4 py-2.5 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-mono"
              />
            </div>
          </div>
          
          <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 text-sm text-blue-200">
            <p>Keys are stored securely in your browser's local storage and are never transmitted to our servers except during direct API execution.</p>
          </div>
        </div>
        
        <div className="p-6 border-t border-white/10 bg-slate-950/50 flex justify-end">
          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-medium transition-colors"
          >
            <Save className="h-4 w-4" />
            Save Configuration
          </button>
        </div>
      </div>
    </div>
  );
}
