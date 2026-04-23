import React, { useState } from 'react';
import { ShieldAlert, CreditCard, Terminal, Bot, Send, Zap, Settings2, AlertTriangle, CheckCircle2, Volume2, VolumeX } from 'lucide-react';
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export function SuperAdmin() {
  const [aiInput, setAiInput] = useState('');
  const [aiResponses, setAiResponses] = useState<{role: string, text: string}[]>([
    { role: 'ai', text: 'Super Admin recognized. I am your personal AI assistant, connected to the agentic team. How can we assist with platform modifications or manual operations today?' }
  ]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(true);
  
  // System States
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [bypassNdisSync, setBypassNdisSync] = useState(false);
  const [privacyLevels, setPrivacyLevels] = useState<Record<string, string>>({
    participant: 'standard',
    'social-worker': 'standard'
  });

  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentStatus, setPaymentStatus] = useState<string | null>(null);

  const handleAiCommand = async () => {
    if (!aiInput.trim()) return;
    const newResponses = [...aiResponses, { role: 'admin', text: aiInput }];
    setAiResponses(newResponses);
    setAiInput('');
    setIsProcessing(true);

    try {
      const chatSession = ai.chats.create({
        model: "gemini-2.5-flash",
        config: {
          tools: [{
            functionDeclarations: [
              {
                name: "setMaintenanceMode",
                description: "Enables or disables maintenance mode, locking out all users except Super Admin.",
                parameters: {
                  type: Type.OBJECT,
                  properties: {
                    enabled: { type: Type.BOOLEAN, description: "True to enable maintenance mode, false to disable." }
                  },
                  required: ["enabled"]
                }
              },
              {
                name: "setDefaultPrivacyLevel",
                description: "Sets the default privacy level for a specific role.",
                parameters: {
                  type: Type.OBJECT,
                  properties: {
                    role: { type: Type.STRING, description: "The role to set privacy for, e.g., 'participant', 'social-worker'" },
                    level: { type: Type.STRING, description: "The privacy level, e.g., 'high', 'standard', 'low'" }
                  },
                  required: ["role", "level"]
                }
              },
              {
                name: "setNdisSyncBypass",
                description: "Enables or disables the NDIS API Sync bypass setting.",
                parameters: {
                  type: Type.OBJECT,
                  properties: {
                    enabled: { type: Type.BOOLEAN, description: "True to bypass sync, false to enable sync." }
                  },
                  required: ["enabled"]
                }
              }
            ]
          }],
          systemInstruction: "You are an elite AI assistant for a team of agentic AIs managing the NDIS FlowOS platform. The Super Admin will give you commands. Use your tools to execute system changes if requested. If you use a tool, explain what you did concisely."
        }
      });

      const response = await chatSession.sendMessage({
        message: aiInput
      });

      let responseText = response.text || '';

      if (response.functionCalls && response.functionCalls.length > 0) {
        const call = response.functionCalls[0];
        const args = call.args as any;
        
        if (call.name === "setMaintenanceMode") {
          setMaintenanceMode(args.enabled);
          responseText = `Action Executed: Maintenance mode has been ${args.enabled ? 'enabled' : 'disabled'}.`;
        } else if (call.name === "setDefaultPrivacyLevel") {
          setPrivacyLevels(prev => ({ ...prev, [args.role]: args.level }));
          responseText = `Action Executed: Default privacy level for ${args.role} set to ${args.level}.`;
        } else if (call.name === "setNdisSyncBypass") {
          setBypassNdisSync(args.enabled);
          responseText = `Action Executed: NDIS API Sync bypass has been ${args.enabled ? 'enabled' : 'disabled'}.`;
        }
      }

      setAiResponses([...newResponses, { role: 'ai', text: responseText }]);

      if (isVoiceEnabled && 'speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(responseText);
        window.speechSynthesis.speak(utterance);
      }
    } catch (error) {
      console.error(error);
      setAiResponses([...newResponses, { role: 'ai', text: 'Error connecting to agentic team. Please check system logs.' }]);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleManualPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setPaymentStatus('processing');
    setTimeout(() => {
      setPaymentStatus('success');
      setTimeout(() => setPaymentStatus(null), 3000);
    }, 1500);
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex items-center gap-4 mb-8">
        <div className="p-4 bg-red-100 text-red-600 rounded-2xl">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Super Admin Panel</h1>
          <p className="text-slate-500 font-medium mt-1">Restricted Access: Manual payments, sudden implementations, and Agentic AI Command Center.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Left Column: Manual Operations & System Toggles */}
        <div className="space-y-8">
          
          {/* Manual Payment Gateway */}
          <div className="bg-white p-8 rounded-3xl border-2 border-slate-200 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <CreditCard className="w-6 h-6 text-slate-700" />
              <h2 className="text-xl font-bold text-slate-900">Manual Payment Gateway</h2>
            </div>
            <form onSubmit={handleManualPayment} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Provider / Participant ID</label>
                <input type="text" required className="w-full mt-1 p-3 border-2 border-slate-200 rounded-xl focus:border-red-500 focus:ring-0" placeholder="e.g. PRV-99281" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Amount (AUD)</label>
                <input type="number" required value={paymentAmount} onChange={e => setPaymentAmount(e.target.value)} className="w-full mt-1 p-3 border-2 border-slate-200 rounded-xl focus:border-red-500 focus:ring-0" placeholder="0.00" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Override Reason</label>
                <input type="text" required className="w-full mt-1 p-3 border-2 border-slate-200 rounded-xl focus:border-red-500 focus:ring-0" placeholder="e.g. Emergency funds release" />
              </div>
              <button 
                type="submit" 
                disabled={paymentStatus === 'processing'}
                className="w-full bg-slate-900 text-white font-bold py-3 rounded-xl hover:bg-slate-800 transition flex justify-center items-center gap-2"
              >
                {paymentStatus === 'processing' ? 'Processing...' : paymentStatus === 'success' ? <><CheckCircle2 className="w-5 h-5"/> Payment Pushed</> : 'Force Payment'}
              </button>
            </form>
          </div>

          {/* Sudden Implementations / Toggles */}
          <div className="bg-white p-8 rounded-3xl border-2 border-slate-200 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <Zap className="w-6 h-6 text-slate-700" />
              <h2 className="text-xl font-bold text-slate-900">Sudden Implementations</h2>
            </div>
            <div className="space-y-4">
              <div className={`flex items-center justify-between p-4 border rounded-xl transition-colors ${maintenanceMode ? 'bg-red-50 border-red-200' : 'bg-slate-50 border-slate-200'}`}>
                <div>
                  <h4 className={`font-bold ${maintenanceMode ? 'text-red-900' : 'text-slate-900'}`}>Maintenance Mode</h4>
                  <p className={`text-xs ${maintenanceMode ? 'text-red-700' : 'text-slate-500'}`}>Lock out all users except Super Admin.</p>
                </div>
                <button 
                  onClick={() => setMaintenanceMode(!maintenanceMode)}
                  className={`${maintenanceMode ? 'bg-red-600' : 'bg-slate-200 text-slate-700'} text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors`}
                >
                  {maintenanceMode ? 'Disable' : 'Enable'}
                </button>
              </div>
              <div className={`flex items-center justify-between p-4 border rounded-xl transition-colors ${bypassNdisSync ? 'bg-amber-50 border-amber-200' : 'bg-slate-50 border-slate-200'}`}>
                <div>
                  <h4 className={`font-bold ${bypassNdisSync ? 'text-amber-900' : 'text-slate-900'}`}>Bypass NDIS API Sync</h4>
                  <p className={`text-xs ${bypassNdisSync ? 'text-amber-700' : 'text-slate-500'}`}>Run platform locally without external API checks.</p>
                </div>
                <button 
                  onClick={() => setBypassNdisSync(!bypassNdisSync)}
                  className={`${bypassNdisSync ? 'bg-amber-600 text-white' : 'bg-slate-200 text-slate-700'} px-4 py-2 rounded-lg text-sm font-bold transition-colors`}
                >
                  {bypassNdisSync ? 'Disable' : 'Enable'}
                </button>
              </div>
              
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                <h4 className="font-bold text-slate-900">Active Privacy Levels</h4>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Participants:</span>
                  <span className="font-bold text-indigo-600 capitalize">{privacyLevels.participant}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Social Workers:</span>
                  <span className="font-bold text-indigo-600 capitalize">{privacyLevels['social-worker']}</span>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Right Column: AI Command Center */}
        <div className="bg-slate-950 rounded-3xl border-2 border-slate-800 shadow-xl flex flex-col overflow-hidden h-[800px]">
          <div className="p-6 border-b border-slate-800 bg-slate-900 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Bot className="w-6 h-6 text-cyan-400" />
              <h2 className="text-xl font-bold text-white">Agentic AI Command Center</h2>
            </div>
            <div className="flex items-center gap-2">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-500"></span>
              </span>
              <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest">Agents Online</span>
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {aiResponses.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'admin' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] p-4 rounded-2xl ${
                  msg.role === 'admin' 
                    ? 'bg-indigo-600 text-white rounded-tr-sm' 
                    : 'bg-slate-800 text-slate-300 border border-slate-700 rounded-tl-sm'
                }`}>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                </div>
              </div>
            ))}
            {isProcessing && (
              <div className="flex justify-start">
                <div className="bg-slate-800 text-slate-400 border border-slate-700 p-4 rounded-2xl rounded-tl-sm text-sm flex items-center gap-2">
                  <Terminal className="w-4 h-4 animate-pulse" /> Agents are executing...
                </div>
              </div>
            )}
          </div>

          <div className="p-4 bg-slate-900 border-t border-slate-800">
            <div className="relative flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsVoiceEnabled(!isVoiceEnabled)}
                className="p-2 text-slate-400 hover:text-cyan-400 transition"
                title={isVoiceEnabled ? "Mute AI Voice" : "Enable AI Voice"}
              >
                {isVoiceEnabled ? <Volume2 className="w-5 h-5 text-cyan-400" /> : <VolumeX className="w-5 h-5" />}
              </button>
              <div className="relative flex-1">
                <input 
                  type="text" 
                  value={aiInput}
                  onChange={(e) => setAiInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAiCommand()}
                  placeholder="Command the agentic team (e.g. 'Enable maintenance mode')"
                  className="w-full bg-slate-950 text-white border border-slate-700 rounded-xl pl-4 pr-12 py-4 focus:outline-none focus:border-cyan-500"
                />
                <button 
                  onClick={handleAiCommand}
                  disabled={isProcessing || !aiInput.trim()}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-500 disabled:opacity-50 transition"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
