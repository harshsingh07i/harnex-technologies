import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  TrendingUp, 
  TrendingDown,
  Database, 
  Bot, 
  Sparkles, 
  RefreshCw, 
  Trash2,
  X
} from 'lucide-react';
import { crmService, type Lead, subscribeToLeads } from '../../utils/supabaseClient';
import { Gauge } from './Gauge';

export const DashboardPreview: React.FC = () => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);
  const [summaries, setSummaries] = useState<Record<string, string>>({});

  // Load leads using real-time subscription
  useEffect(() => {
    const unsubscribe = subscribeToLeads((updatedLeads) => {
      setLeads(updatedLeads);
      const summaryMap: Record<string, string> = {};
      updatedLeads.forEach(lead => {
        if (lead.ai_summary) {
          summaryMap[lead.id] = lead.ai_summary;
        }
      });
      setSummaries(summaryMap);
    });
    return () => unsubscribe();
  }, []);

  // Update lead status
  const handleUpdateStatus = async (id: string, currentStatus: Lead['status']) => {
    const statuses: Lead['status'][] = ['new', 'contacted', 'qualified', 'proposal_sent', 'closed'];
    const nextIndex = (statuses.indexOf(currentStatus) + 1) % statuses.length;
    const nextStatus = statuses[nextIndex];
    await crmService.updateLeadStatus(id, nextStatus);
  };

  // Generate AI Summary
  const handleGenerateSummary = async (leadId: string) => {
    setSelectedLeadId(leadId);
    setIsGeneratingSummary(true);
    setTimeout(async () => {
      const summary = await crmService.generateAiSummary(leadId);
      if (summary) {
        setSummaries(prev => ({ ...prev, [leadId]: summary }));
      }
      setIsGeneratingSummary(false);
    }, 1200);
  };

  // Delete lead
  const handleDeleteLead = async (id: string) => {
    if (confirm("Are you sure you want to delete this lead from the database?")) {
      await crmService.deleteLead(id);
      if (selectedLeadId === id) setSelectedLeadId(null);
    }
  };

  return (
    <div className="bg-[#f5f2ee] rounded-3xl border border-neutral-300/40 p-5 sm:p-7 w-full max-w-[1100px] mx-auto shadow-xl relative text-left">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* CARD 1: Clicks Analytics Card */}
        <div className="bg-white border border-neutral-200/60 rounded-2xl p-5 shadow-sm h-[340px] flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] text-neutral-400 font-bold uppercase tracking-wider block font-sans">
                Total Outreach Clicks
              </span>
              <h4 className="text-4xl font-extrabold text-neutral-900 mt-1.5 font-sans tracking-tight">
                24,842
              </h4>
            </div>
            <span className="inline-flex items-center gap-0.5 px-2.5 py-0.5 rounded-full bg-red-50 text-red-500 border border-red-100 text-[10px] font-bold font-sans">
              <TrendingDown className="w-3 h-3 stroke-[2.5]" /> -8.2%
            </span>
          </div>

          {/* Custom 40-tick Semi-circle Gauge */}
          <div className="flex justify-center -my-2 select-none">
            <Gauge value={92} variant="convix" size={130} />
          </div>

          {/* Toggle tabs */}
          <div className="flex items-center gap-1 bg-neutral-100 p-0.5 rounded-full w-fit mx-auto text-[10px] font-bold text-neutral-500">
            <button type="button" className="px-3 py-1 rounded-full hover:text-neutral-800 transition-colors">All-time</button>
            <button type="button" className="px-3 py-1 rounded-full bg-white text-neutral-900 shadow-sm border border-neutral-200/50">Monthly</button>
            <button type="button" className="px-3 py-1 rounded-full hover:text-neutral-800 transition-colors">Weekly</button>
          </div>
        </div>

        {/* CARD 2: CRM Leads List (Interactive Leads Table!) */}
        <div className="bg-white border border-neutral-200/60 rounded-2xl p-5 shadow-sm h-[340px] flex flex-col justify-between relative lg:col-span-1">
          <div className="space-y-3 h-full flex flex-col justify-between overflow-hidden">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Database className="w-4 h-4 text-[#ef4d23]" />
                <span className="text-[11px] text-neutral-400 font-bold uppercase tracking-wider block font-sans">
                  Interactive Lead Database
                </span>
              </div>
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            </div>

            {/* Scrollable leads table inside card */}
            <div className="flex-1 overflow-y-auto pr-1 py-1 space-y-2 scrollbar-thin scrollbar-thumb-neutral-200 scrollbar-track-transparent">
              {leads.map((lead) => (
                <div key={lead.id} className="p-2 rounded-xl bg-neutral-50 border border-neutral-200/50 hover:bg-neutral-100/50 transition-colors text-[11px] space-y-1.5 relative group">
                  <div className="flex items-start justify-between">
                    <div>
                      <strong className="text-neutral-800 font-semibold">{lead.name}</strong>
                      <span className="text-[9px] text-neutral-400 block -mt-0.5">{lead.company}</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleUpdateStatus(lead.id, lead.status)}
                        className={`capitalize px-2 py-0.5 rounded-full text-[9px] font-semibold border transition-all ${
                          lead.status === 'new' 
                            ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' 
                            : lead.status === 'contacted' 
                            ? 'bg-amber-500/10 text-amber-500 border-amber-500/20'
                            : lead.status === 'qualified'
                            ? 'bg-purple-500/10 text-purple-500 border-purple-500/20'
                            : lead.status === 'proposal_sent'
                            ? 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20'
                            : 'bg-green-500/10 text-green-500 border-green-500/20'
                        }`}
                        title="Click to cycle status"
                      >
                        {lead.status.replace('_', ' ')}
                      </button>
                      
                      <button
                        type="button"
                        onClick={() => setSelectedLeadId(selectedLeadId === lead.id ? null : lead.id)}
                        className="p-1 hover:text-[#ef4d23] text-neutral-400 transition-colors"
                        title="View details"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteLead(lead.id)}
                        className="p-1 hover:text-red-500 text-neutral-400 transition-colors opacity-0 group-hover:opacity-100"
                        title="Delete"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {leads.length === 0 && (
                <div className="text-neutral-400 text-center py-10 font-medium text-xs">No active CRM leads logged.</div>
              )}
            </div>

            <div className="text-[10px] text-neutral-400 font-semibold font-mono border-t border-neutral-100 pt-2 flex items-center justify-between">
              <span>Syncing with Supabase</span>
              <span className="text-green-500 flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full" /> Connected
              </span>
            </div>
          </div>

          {/* AI Drawer overlay inside card */}
          <AnimatePresence>
            {selectedLeadId && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 15 }}
                className="absolute inset-0 bg-white/95 backdrop-blur-sm p-4 rounded-2xl flex flex-col justify-between border border-neutral-200 z-30"
              >
                <div className="space-y-2 h-[82%] overflow-y-auto">
                  <div className="flex items-center justify-between">
                    <h5 className="font-bold text-neutral-800 text-[11px] uppercase tracking-wider flex items-center gap-1">
                      <Bot className="w-3.5 h-3.5 text-[#ef4d23]" /> Cognitive AI Summary
                    </h5>
                    <button 
                      type="button"
                      onClick={() => setSelectedLeadId(null)}
                      className="p-0.5 text-neutral-400 hover:text-neutral-600 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {(() => {
                    const lead = leads.find(l => l.id === selectedLeadId);
                    if (!lead) return null;
                    return (
                      <div className="text-[11px] space-y-2 text-neutral-600">
                        <div className="bg-neutral-50 p-2 rounded-lg border border-neutral-200/50">
                          <p className="font-semibold text-neutral-800">Inquiry details:</p>
                          <p className="italic font-medium text-neutral-500 leading-relaxed mt-0.5">"{lead.message}"</p>
                          <p className="text-[9px] text-neutral-400 font-semibold mt-1">Budget: {lead.budget || 'Custom'}</p>
                        </div>

                        {isGeneratingSummary ? (
                          <div className="flex items-center gap-2 text-neutral-400 py-3 justify-center">
                            <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#ef4d23]" />
                            <span className="font-semibold">DeepMind AI analyzing...</span>
                          </div>
                        ) : summaries[lead.id] ? (
                          <div className="bg-orange-50/40 p-2 rounded-lg border border-orange-200/40 leading-relaxed whitespace-pre-line text-neutral-700 text-[10.5px]">
                            {summaries[lead.id]}
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleGenerateSummary(lead.id)}
                            className="w-full py-1.5 bg-[#ef4d23]/10 hover:bg-[#ef4d23] text-[#ef4d23] hover:text-white rounded-lg border border-[#ef4d23]/25 font-bold transition-all text-center block mt-1"
                          >
                            Trigger AI Summary
                          </button>
                        )}
                      </div>
                    );
                  })()}
                </div>
                
                <button
                  type="button"
                  onClick={() => setSelectedLeadId(null)}
                  className="w-full py-1.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 text-[10px] font-bold rounded-lg border border-neutral-200 transition-colors text-center"
                >
                  Close Details
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* CARD 3: Video Plays / AI Automation telemetry */}
        <div className="bg-white border border-neutral-200/60 rounded-2xl p-5 shadow-sm h-[340px] flex flex-col justify-between md:col-span-1">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] text-neutral-400 font-bold uppercase tracking-wider block font-sans">
                AI Agent Efficiency
              </span>
              <h4 className="text-4xl font-extrabold text-neutral-900 mt-1.5 font-sans tracking-tight">
                94%
              </h4>
            </div>
            <span className="inline-flex items-center gap-0.5 px-2.5 py-0.5 rounded-full bg-neutral-100 text-neutral-500 border border-neutral-200/50 text-[10px] font-bold font-sans">
              <TrendingUp className="w-3 h-3 text-neutral-400 stroke-[2.5]" /> +0.4%
            </span>
          </div>

          {/* Gray semi-circular gauge at 68% */}
          <div className="flex justify-center -my-2 select-none">
            <Gauge value={68} variant="convix" color="#9ca3af" size={130} />
          </div>

          {/* Toggle tabs */}
          <div className="flex items-center gap-1 bg-neutral-100 p-0.5 rounded-full w-fit mx-auto text-[10px] font-bold text-neutral-500">
            <button type="button" className="px-3 py-1 rounded-full hover:text-neutral-800 transition-colors">All-time</button>
            <button type="button" className="px-3 py-1 rounded-full bg-white text-neutral-900 shadow-sm border border-neutral-200/50">Monthly</button>
            <button type="button" className="px-3 py-1 rounded-full hover:text-neutral-800 transition-colors">Weekly</button>
          </div>
        </div>

      </div>
    </div>
  );
};
