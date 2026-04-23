import React, { useState, useEffect } from 'react';
import { Bot, Calendar as CalendarIcon, Book, BarChart3, Users, Send, Plus, Clock, Shield, CheckCircle2, AlertCircle, Volume2, VolumeX } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { dbService } from '../services/db';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export function ProviderWorkspace() {
  // AI Chat State
  const [aiInput, setAiInput] = useState('');
  const [chatHistory, setChatHistory] = useState<{role: string, text: string, suggestions?: string[]}[]>([
    { 
      role: 'ai', 
      text: 'Hello! I am your personal Provider AI Assistant. I am here to help you brainstorm, manage your team, and action platform tasks. How can I support your operations today?',
      suggestions: ['Draft a welcome email', 'Review pending approvals', 'Analyze budget utilization']
    }
  ]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(true);

  // Platform Data Context
  const [participantsList, setParticipantsList] = useState<any[]>([]);
  const [recentNotesList, setRecentNotesList] = useState<any[]>([]);

  useEffect(() => {
    // Fetch live platform context for the AI
    const fetchContextData = async () => {
      try {
        const pList = await dbService.getAll('participants');
        const nList = await dbService.getAll('notes');
        setParticipantsList(pList || []);
        
        // Sort notes by date desc and limit to top 10
        const sortedNotes = (nList || []).sort((a: any, b: any) => {
          return new Date(b.date || b.createdAt).getTime() - new Date(a.date || a.createdAt).getTime();
        }).slice(0, 10);
        
        setRecentNotesList(sortedNotes);
      } catch (error) {
        console.error("Failed to load context data:", error);
      }
    };
    fetchContextData();
  }, []);

  // Journal State
  const [journalEntry, setJournalEntry] = useState('');
  const [journal, setJournal] = useState<{date: string, text: string}[]>([]);

  // Reminders State
  const [newReminder, setNewReminder] = useState('');
  const [reminders, setReminders] = useState<{id: number, text: string, time: string, done: boolean}[]>([]);

  // Admin Placements State (Max 3)
  const admins = [
    { id: 1, name: 'Available Slot', role: 'Unassigned', status: 'Empty' },
    { id: 2, name: 'Available Slot', role: 'Unassigned', status: 'Empty' },
    { id: 3, name: 'Available Slot', role: 'Unassigned', status: 'Empty' },
  ];

  const handleAiSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiInput.trim()) return;
    
    const newHistory = [...chatHistory, { role: 'admin', text: aiInput }];
    setChatHistory(newHistory);
    setAiInput('');
    setIsProcessing(true);

    try {
      // Build dynamic context string
      const activeCount = participantsList.length;
      const recentLogs = recentNotesList.map((n, i) => `${i + 1}. [${new Date(n.date || n.createdAt).toLocaleDateString()}] ${n.type || 'Note'}: ${n.content?.substring(0, 100)}...`).join('\n        ');
      const keyParticipants = participantsList.slice(0, 10).map(p => `- ${p.fullName || p.firstName} (Goals: ${p.goals || 'Not specified'})`).join('\n        ');

      const systemContext = `
      CURRENT CONTEXT & DATA:
      - Provider: Provider Alpha
      - Active Participants: ${activeCount}
      - Recent Activity Logs & Voice Notes (Last 10):
        ${recentLogs || 'No recent activity logs.'}
      - Key Participants (Sample):
        ${keyParticipants || 'No registered participants.'}
      `;

      const prompt = `You are a highly capable, empathetic, and humanised AI personal assistant for an NDIS Provider Admin. You are operating within a strict multi-tenant environment where this provider's data is completely isolated. You help brainstorm, manage operations, and simulate actioning platform requests (like generating reports, drafting emails, or analyzing data). 
      
      ${systemContext}
      
      The admin says: "${aiInput}". Respond helpfully and professionally, referencing the context if relevant.
      
      OUTPUT FORMAT:
      You must return ONLY a JSON object with the following structure. Do not include markdown code blocks, just the JSON string:
      {
        "text": "Your helpful response here...",
        "suggestions": ["Suggested action 1", "Suggested action 2", "Suggested action 3"]
      }`;
      
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        }
      });
      
      let aiResponseText = 'I have processed your request.';
      let suggestions: string[] = [];
      
      try {
        const data = JSON.parse(response.text || '{}');
        aiResponseText = data.text || aiResponseText;
        suggestions = data.suggestions || [];
      } catch (e) {
        console.error('Failed to parse AI response as JSON:', e);
        aiResponseText = response.text || aiResponseText;
      }

      setChatHistory([...newHistory, { role: 'ai', text: aiResponseText, suggestions }]);
      
      if (isVoiceEnabled && 'speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(aiResponseText);
        window.speechSynthesis.speak(utterance);
      }
    } catch (error) {
      setChatHistory([...newHistory, { role: 'ai', text: 'I am currently experiencing a connection issue. Please try again shortly.' }]);
    } finally {
      setIsProcessing(false);
    }
  };

  const addJournalEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!journalEntry.trim()) return;
    setJournal([{ date: new Date().toISOString().split('T')[0], text: journalEntry }, ...journal]);
    setJournalEntry('');
  };

  const addReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReminder.trim()) return;
    setReminders([...reminders, { id: Date.now(), text: newReminder, time: 'Upcoming', done: false }]);
    setNewReminder('');
  };

  const toggleReminder = (id: number) => {
    setReminders(reminders.map(r => r.id === id ? { ...r, done: !r.done } : r));
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {/* Header & Tenant Context */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-3xl border-2 border-slate-200 shadow-sm">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Provider Admin Workspace</h1>
          <p className="text-slate-500 font-medium mt-1">Your personal AI assistant, daily journal, and operational overview.</p>
        </div>
        <div className="flex items-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-2 rounded-xl border border-indigo-100">
          <Shield className="w-5 h-5" />
          <span className="text-sm font-bold">Secure Tenant: Provider Alpha</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: AI Assistant & Analytics */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* AI Assistant Chat */}
          <div className="bg-white rounded-3xl border-2 border-slate-200 shadow-sm flex flex-col h-[600px] overflow-hidden">
            <div className="p-4 border-b border-slate-100 bg-indigo-600 text-white flex items-center gap-3">
              <div className="p-2 bg-white/20 rounded-xl">
                <Bot className="w-6 h-6" />
              </div>
              <div>
                <h2 className="font-bold text-lg">AI Personal Assistant</h2>
                <p className="text-indigo-100 text-xs font-medium">Brainstorming, Task Automation & Insights</p>
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50">
              {chatHistory.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'admin' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] p-4 rounded-2xl shadow-sm ${
                    msg.role === 'admin' 
                      ? 'bg-indigo-600 text-white rounded-tr-sm' 
                      : 'bg-white text-slate-700 border border-slate-200 rounded-tl-sm'
                  }`}>
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                    {msg.suggestions && msg.suggestions.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {msg.suggestions.map((suggestion, idx) => (
                          <button
                            key={idx}
                            onClick={() => setAiInput(suggestion)}
                            className="text-xs bg-indigo-50 border border-indigo-200 text-indigo-700 hover:bg-indigo-100 hover:border-indigo-300 px-3 py-1.5 rounded-full transition-colors text-left font-medium"
                          >
                            {suggestion}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {isProcessing && (
                <div className="flex justify-start">
                  <div className="bg-white text-slate-500 border border-slate-200 p-4 rounded-2xl rounded-tl-sm text-sm flex flex-col gap-3 shadow-sm min-w-[200px]">
                    <div className="flex items-center gap-2">
                      <Bot className="w-4 h-4 text-indigo-400 animate-pulse" />
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">AI is thinking...</span>
                    </div>
                    <div className="flex gap-1.5 ml-6">
                      <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                      <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                      <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 bg-white border-t border-slate-100">
              <form onSubmit={handleAiSubmit} className="relative flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsVoiceEnabled(!isVoiceEnabled)}
                  className="p-2 text-slate-400 hover:text-indigo-600 transition"
                  title={isVoiceEnabled ? "Mute AI Voice" : "Enable AI Voice"}
                >
                  {isVoiceEnabled ? <Volume2 className="w-5 h-5 text-emerald-600" /> : <VolumeX className="w-5 h-5" />}
                </button>
                <div className="relative flex-1">
                  <input 
                    type="text" 
                    value={aiInput}
                    onChange={(e) => setAiInput(e.target.value)}
                    placeholder="Ask me to draft an email, analyze budgets, or brainstorm..."
                    className="w-full bg-slate-50 text-slate-900 border-2 border-slate-200 rounded-xl pl-4 pr-12 py-3 focus:outline-none focus:border-indigo-500 transition-colors font-medium"
                  />
                  <button 
                    type="submit"
                    disabled={isProcessing || !aiInput.trim()}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Basic Analytics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Active Participants', value: '--', trend: 'Data syncing...', color: 'text-blue-600', bg: 'bg-blue-50' },
              { label: 'Social Workers', value: '--', trend: 'Data syncing...', color: 'text-emerald-600', bg: 'bg-emerald-50' },
              { label: 'Pending Approvals', value: '--', trend: 'Data syncing...', color: 'text-amber-600', bg: 'bg-amber-50' },
              { label: 'Budget Utilisation', value: '--%', trend: 'Data syncing...', color: 'text-purple-600', bg: 'bg-purple-50' },
            ].map((stat, i) => (
              <div key={i} className="bg-white p-4 rounded-2xl border-2 border-slate-100 shadow-sm">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">{stat.label}</p>
                <p className={`text-2xl font-extrabold ${stat.color}`}>{stat.value}</p>
                <p className="text-xs font-medium text-slate-400 mt-1">{stat.trend}</p>
              </div>
            ))}
          </div>

        </div>

        {/* Right Column: Admin Slots, Calendar, Journal */}
        <div className="space-y-6">
          
          {/* Provider Admin Placements */}
          <div className="bg-white p-6 rounded-3xl border-2 border-slate-200 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <Users className="w-5 h-5 text-indigo-600" />
              <h3 className="font-bold text-lg text-slate-900">Admin Placements (3 Max)</h3>
            </div>
            <div className="space-y-3">
              {admins.map((admin) => (
                <div key={admin.id} className={`p-3 rounded-xl border-2 flex items-center justify-between ${admin.status === 'Empty' ? 'border-dashed border-slate-300 bg-slate-50' : 'border-slate-100 bg-white'}`}>
                  <div>
                    <p className={`font-bold ${admin.status === 'Empty' ? 'text-slate-400' : 'text-slate-900'}`}>{admin.name}</p>
                    <p className="text-xs font-medium text-slate-500">{admin.role}</p>
                  </div>
                  {admin.status === 'Empty' ? (
                    <button className="p-2 bg-indigo-100 text-indigo-600 rounded-lg hover:bg-indigo-200 transition">
                      <Plus className="w-4 h-4" />
                    </button>
                  ) : (
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Calendar & Reminders */}
          <div className="bg-white p-6 rounded-3xl border-2 border-slate-200 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <CalendarIcon className="w-5 h-5 text-indigo-600" />
              <h3 className="font-bold text-lg text-slate-900">Reminders & Alarms</h3>
            </div>
            <div className="space-y-3 mb-4">
              {reminders.length === 0 ? (
                <p className="text-sm text-slate-500 italic p-3 bg-slate-50 rounded-xl border border-slate-100 mb-4">No active reminders.</p>
              ) : reminders.map((reminder) => (
                <div key={reminder.id} className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <button onClick={() => toggleReminder(reminder.id)} className={`mt-0.5 shrink-0 ${reminder.done ? 'text-emerald-500' : 'text-slate-300 hover:text-indigo-400'}`}>
                    <CheckCircle2 className="w-5 h-5" />
                  </button>
                  <div>
                    <p className={`text-sm font-bold ${reminder.done ? 'text-slate-400 line-through' : 'text-slate-900'}`}>{reminder.text}</p>
                    <p className="text-xs font-medium text-slate-500 flex items-center gap-1 mt-1">
                      <Clock className="w-3 h-3" /> {reminder.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <form onSubmit={addReminder} className="flex gap-2">
              <input 
                type="text" 
                value={newReminder}
                onChange={(e) => setNewReminder(e.target.value)}
                placeholder="New reminder..." 
                className="flex-1 bg-slate-50 border-2 border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
              />
              <button type="submit" className="p-2 bg-slate-900 text-white rounded-xl hover:bg-slate-800">
                <Plus className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* Provider Journal / Diary */}
          <div className="bg-white p-6 rounded-3xl border-2 border-slate-200 shadow-sm flex flex-col h-[300px]">
            <div className="flex items-center gap-2 mb-4">
              <Book className="w-5 h-5 text-indigo-600" />
              <h3 className="font-bold text-lg text-slate-900">Provider Journal</h3>
            </div>
            <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2">
              {journal.length === 0 ? (
                 <p className="text-sm text-slate-500 italic flex items-center justify-center h-full">Your journal is currently empty.</p>
              ) : journal.map((entry, i) => (
                <div key={i} className="border-l-2 border-indigo-200 pl-3">
                  <p className="text-xs font-bold text-indigo-600 mb-1">{entry.date}</p>
                  <p className="text-sm text-slate-700 leading-relaxed">{entry.text}</p>
                </div>
              ))}
            </div>
            <form onSubmit={addJournalEntry} className="mt-auto relative">
              <textarea 
                value={journalEntry}
                onChange={(e) => setJournalEntry(e.target.value)}
                placeholder="Write a private journal entry..." 
                className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl p-3 text-sm focus:outline-none focus:border-indigo-500 resize-none h-20"
              />
              <button type="submit" className="absolute bottom-3 right-3 p-1.5 bg-indigo-100 text-indigo-700 rounded-lg hover:bg-indigo-200">
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>

        </div>
      </div>
    </div>
  );
}
