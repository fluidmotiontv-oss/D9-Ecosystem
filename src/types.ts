export interface AgentConfig {
  id: string;
  name: string;
  systemPrompt: string;
  persona: string;
  createdAt: number;
  role?: string;
  archetype?: string;
  tools?: string[];
}

export interface EcosystemSettings {
  geminiKey?: string;
  openAiKey?: string;
  licenseKey?: string;
  dealsAudited: number;
  emailsDispatched: number;
  calculatedRoi: number;
}

export type AppView = 'aegis' | 'revenue_engine' | 'dragon9';

