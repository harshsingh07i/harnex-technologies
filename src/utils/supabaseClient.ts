import { createClient } from '@supabase/supabase-js';

// Get credentials from environment
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Create a real Supabase client if credentials exist
export const supabase = supabaseUrl && supabaseAnonKey 
  ? createClient(supabaseUrl, supabaseAnonKey) 
  : null;

// Simulated CRM Database schema for local testing and presentation
export interface Lead {
  id: string;
  name: string;
  email: string;
  company: string;
  service: string;
  message: string;
  status: 'new' | 'contacted' | 'qualified' | 'proposal_sent' | 'closed';
  created_at: string;
  ai_summary?: string;
  budget?: string;
  country?: string;
  currency?: string;
}

// Default mock leads
const INITIAL_LEADS: Lead[] = [
  {
    id: 'lead-1',
    name: 'Sarah Jenkins',
    email: 'sarah.j@vertexai.io',
    company: 'Vertex AI Systems',
    service: 'AI Automation',
    message: 'We are looking to automate our customer service routing and document classification pipelines. Looking for a custom solution that can integrate with our current Slack and email clients.',
    status: 'new',
    created_at: new RegExp(/^\d{4}-\d{2}-\d{2}/).test(new Date().toISOString()) 
      ? new Date(Date.now() - 30 * 60 * 1000).toISOString() // 30 mins ago
      : new Date().toISOString(),
    budget: '$15,000 - $30,000',
    ai_summary: 'Wants automated document classification & routing. Needs Slack/Email sync. Fit for Harnex Automations Core.'
  },
  {
    id: 'lead-2',
    name: 'Devin Carter',
    email: 'devin@blockflow.tech',
    company: 'Blockflow Technologies',
    service: 'SaaS Platforms',
    message: 'Building a web3 data indexer and need a highly performant, responsive analytics dashboard in React/TypeScript, coupled with secure payment gateways and subscription management.',
    status: 'qualified',
    created_at: new Date(Date.now() - 3 * 3600 * 1000).toISOString(), // 3 hours ago
    budget: '$50,000+',
    ai_summary: 'Needs performant React/TS data dashboard with subscriptions. High budget enterprise project.'
  },
  {
    id: 'lead-3',
    name: 'Elena Rostova',
    email: 'elena.rostova@healthsync.org',
    company: 'HealthSync Medical',
    service: 'Cloud Infrastructure',
    message: 'We require a HIPAA-compliant AWS infrastructure deployment setup with Terraform, logging aggregation, and automatic failovers. Our team needs this deployed within 6 weeks.',
    status: 'contacted',
    created_at: new Date(Date.now() - 24 * 3600 * 1000).toISOString(), // 1 day ago
    budget: '$30,000 - $50,000',
    ai_summary: 'HIPAA AWS setup via Terraform. Strict 6-week timeline. Requires advanced cloud design.'
  }
];

// Helper to load leads from localStorage
const getLocalLeads = (): Lead[] => {
  const data = localStorage.getItem('harnex_crm_leads');
  if (!data) {
    localStorage.setItem('harnex_crm_leads', JSON.stringify(INITIAL_LEADS));
    return INITIAL_LEADS;
  }
  try {
    return JSON.parse(data);
  } catch (e) {
    return INITIAL_LEADS;
  }
};

// Event emitter helper for real-time local updates
type LeadListener = (leads: Lead[]) => void;
const listeners = new Set<LeadListener>();

export const subscribeToLeads = (callback: LeadListener) => {
  listeners.add(callback);
  // Send current leads immediately
  callback(getLocalLeads());
  return () => {
    listeners.delete(callback);
  };
};

const notifyListeners = () => {
  const currentLeads = getLocalLeads();
  listeners.forEach(listener => listener(currentLeads));
};

// CRM Database Actions
export const crmService = {
  async getLeads(): Promise<Lead[]> {
    if (supabase) {
      const { data, error } = await supabase
        .from('leads')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data) return data as Lead[];
      console.warn('Supabase fetch failed, falling back to simulator:', error);
    }
    return getLocalLeads().sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },

  async addLead(leadData: Omit<Lead, 'id' | 'created_at' | 'status' | 'ai_summary'>): Promise<Lead> {
    const newLead: Lead = {
      ...leadData,
      id: `lead-${Math.random().toString(36).substr(2, 9)}`,
      created_at: new Date().toISOString(),
      status: 'new',
      ai_summary: `AI Agent Summary: Client from ${leadData.company} is interested in ${leadData.service}. Needs assessment of requested integration: "${leadData.message.substring(0, 80)}...".`
    };

    // Direct trigger to Make.com Webhook for 100% reliable notification delivery
    try {
      await fetch("https://hook.eu1.make.com/dlccqcbaxtnp4tsvnsm3pbevl8qdru5r", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          type: "INSERT",
          table: "leads",
          record: newLead,
          schema: "public"
        })
      });
    } catch (e) {
      console.warn("Direct Make.com webhook dispatch failed:", e);
    }

    if (supabase) {
      const { data, error } = await supabase
        .from('leads')
        .insert([newLead])
        .select()
        .single();
      if (!error && data) {
        notifyListeners();
        return data as Lead;
      }
      console.warn('Supabase insert failed, falling back to simulator:', error);
    }

    // Fallback/Simulated database save
    const leads = getLocalLeads();
    leads.push(newLead);
    localStorage.setItem('harnex_crm_leads', JSON.stringify(leads));
    notifyListeners();

    // Simulate sending email/WhatsApp background tasks in dev console
    console.log(`%c[SIMULATOR] Send Email to harnextechnologies@gmail.com for lead from ${leadData.name}`, 'color: #38bdf8; font-weight: bold;');
    console.log(`%c[SIMULATOR] Twilio dispatching WhatsApp alert to admin for ${leadData.name}'s request`, 'color: #22c55e; font-weight: bold;');

    return newLead;
  },

  async updateLeadStatus(id: string, status: Lead['status']): Promise<Lead | null> {
    if (supabase) {
      const { data, error } = await supabase
        .from('leads')
        .update({ status })
        .eq('id', id)
        .select()
        .single();
      if (!error && data) {
        notifyListeners();
        return data as Lead;
      }
    }

    const leads = getLocalLeads();
    const index = leads.findIndex(l => l.id === id);
    if (index !== -1) {
      leads[index].status = status;
      localStorage.setItem('harnex_crm_leads', JSON.stringify(leads));
      notifyListeners();
      return leads[index];
    }
    return null;
  },

  async generateAiSummary(id: string): Promise<string | null> {
    // Generates a mock complex AI assessment for CRM analysis
    const leads = getLocalLeads();
    const index = leads.findIndex(l => l.id === id);
    if (index !== -1) {
      const lead = leads[index];
      const servicesGlow = lead.service;
      const budget = lead.budget || 'To be discussed';
      
      const summary = `### DeepMind AI Summary Analysis
- **Core Requirement**: Advanced ${servicesGlow} solutions for ${lead.company}.
- **Complexity Assessment**: High infrastructure dependency, potential custom dashboard design required.
- **Client Profile**: ${lead.name} (${lead.email}) displays high purchase intent.
- **Budget Scope**: ${budget}.
- **Action Plan**: Schedule 15-min discovery call. Suggested response deck: "Enterprise AI Automations & React Dashboards Overview".`;

      leads[index].ai_summary = summary;
      localStorage.setItem('harnex_crm_leads', JSON.stringify(leads));
      notifyListeners();
      return summary;
    }
    return null;
  },

  async deleteLead(id: string): Promise<boolean> {
    if (supabase) {
      const { error } = await supabase
        .from('leads')
        .delete()
        .eq('id', id);
      if (!error) {
        notifyListeners();
        return true;
      }
    }
    
    const leads = getLocalLeads();
    const filtered = leads.filter(l => l.id !== id);
    localStorage.setItem('harnex_crm_leads', JSON.stringify(filtered));
    notifyListeners();
    return true;
  }
};
