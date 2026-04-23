import { BrainCircuit, Plus, MessageSquare, Trash2, Loader2, Volume2, VolumeX } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { GoogleGenAI } from "@google/genai";
import { db, auth } from '../firebase';
import { collection, addDoc, query, orderBy, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { dbService } from '../services/db';

interface Agent {
  id: string;
  name: string;
  description: string;
  systemPrompt: string;
}

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

function AgentChat({ agent }: { agent: Agent }) {
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState<{role: 'user' | 'ai', text: string, timestamp: string}[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentSessionId] = useState('session-1');
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(true);

  useEffect(() => {
    if (!auth.currentUser) return;
    
    const tenantId = 'tenant-1'; 
    const agentId = agent.id;
    
    const q = query(
      collection(db, `tenants/${tenantId}/agents/${agentId}/sessions/${currentSessionId}/messages`),
      orderBy('timestamp', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const messages = snapshot.docs.map(doc => doc.data() as {role: 'user' | 'ai', text: string, timestamp: any});
      setChatHistory(messages.map(m => ({
        ...m,
        timestamp: m.timestamp?.toDate ? m.timestamp.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''
      })));
    });

    return () => unsubscribe();
  }, [agent.id, currentSessionId]);

  const handleChat = async () => {
    if (!chatInput.trim() || !auth.currentUser) return;
    
    const tenantId = 'tenant-1'; 
    const agentId = agent.id;
    const messagesRef = collection(db, `tenants/${tenantId}/agents/${agentId}/sessions/${currentSessionId}/messages`);

    const userMessage = {
      role: 'user',
      text: chatInput,
      timestamp: serverTimestamp()
    };
    
    setChatInput('');
    setIsLoading(true);

    try {
      await addDoc(messagesRef, userMessage);

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: chatInput,
        config: {
          systemInstruction: agent.systemPrompt,
        },
      });
      
      const aiResponseText = response.text || 'No response.';
      await addDoc(messagesRef, {
        role: 'ai',
        text: aiResponseText,
        timestamp: serverTimestamp()
      });

      // Speak the response using Web Speech API
      if (isVoiceEnabled && 'speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(aiResponseText);
        window.speechSynthesis.speak(utterance);
      }
    } catch (error) {
      console.error('Chat failed', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="max-h-60 overflow-y-auto space-y-2 mb-2 p-2 bg-slate-50 rounded border">
        {chatHistory.map((msg, i) => (
          <div key={i} className={`text-sm ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
            <span className="block font-semibold text-xs text-slate-500">{msg.role === 'user' ? 'You' : 'Agent'} • {msg.timestamp}</span>
            <span className={`inline-block p-2 rounded-lg ${msg.role === 'user' ? 'bg-cyan-100' : 'bg-white border'}`}>{msg.text}</span>
          </div>
        ))}
        {isLoading && <div className="text-xs text-slate-400 italic">Agent is thinking...</div>}
      </div>
      <div className="flex gap-2">
        <Input placeholder="Ask something..." value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleChat()} />
        <Button variant="outline" size="icon" onClick={() => setIsVoiceEnabled(!isVoiceEnabled)} title={isVoiceEnabled ? "Mute AI Voice" : "Enable AI Voice"}>
          {isVoiceEnabled ? <Volume2 className="w-4 h-4 text-emerald-600" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
        </Button>
        <Button onClick={handleChat} disabled={isLoading}><MessageSquare className="w-4 h-4 mr-2" /> {isLoading ? 'Sending...' : 'Chat'}</Button>
      </div>
    </div>
  );
}

export function AIAgents() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [newAgent, setNewAgent] = useState({ name: '', description: '', systemPrompt: '' });
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = dbService.subscribeToCollection('ai_agents', (data) => {
      setAgents(data as Agent[]);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleCreateAgent = async () => {
    if (!newAgent.name || !newAgent.systemPrompt) return;
    await dbService.add('ai_agents', newAgent);
    setNewAgent({ name: '', description: '', systemPrompt: '' });
    setIsDialogOpen(false);
  };

  const handleDeleteAgent = async (id: string) => {
    await dbService.remove('ai_agents', id);
  };

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">AI Agents</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger render={<Button />}>
              <Plus className="w-4 h-4 mr-2" /> Create Agent
            </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Agent</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <Input placeholder="Name" value={newAgent.name} onChange={e => setNewAgent({...newAgent, name: e.target.value})} />
              <Input placeholder="Description" value={newAgent.description} onChange={e => setNewAgent({...newAgent, description: e.target.value})} />
              <Input placeholder="System Prompt" value={newAgent.systemPrompt} onChange={e => setNewAgent({...newAgent, systemPrompt: e.target.value})} />
              <Button onClick={handleCreateAgent}>Create</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
      
      {loading ? (
        <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin text-slate-400" /></div>
      ) : agents.length === 0 ? (
        <div className="text-center p-12 text-slate-500 bg-slate-50 rounded-xl border border-slate-200">
          No AI agents configured. Create one to get started.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {agents.map(agent => (
            <Card key={agent.id}>
              <CardHeader>
                <CardTitle className="flex justify-between items-center">
                  {agent.name}
                  <Button variant="ghost" size="icon" onClick={() => handleDeleteAgent(agent.id)}><Trash2 className="w-4 h-4 text-rose-500" /></Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-500 mb-2">{agent.description}</p>
                <p className="text-xs text-slate-400 mb-4 bg-slate-50 p-2 rounded border">
                  <span className="font-semibold">System Prompt:</span> {agent.systemPrompt}
                </p>
                <AgentChat agent={agent} />
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
