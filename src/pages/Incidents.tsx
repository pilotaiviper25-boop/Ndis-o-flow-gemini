import React, { useState, useEffect } from 'react';
import { AlertTriangle, Plus, Search, Loader2, Sparkles, FileText } from 'lucide-react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { dbService } from '../services/db';
import { GoogleGenAI } from "@google/genai";
import { auditLogger } from '../services/auditLogger';
import { auth } from '../firebase';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

interface Incident {
  id: string;
  date: string;
  type: string;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  status: string;
  reportable: 'Yes' | 'No';
  description?: string;
}

export function Incidents() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newIncident, setNewIncident] = useState<Omit<Incident, 'id'>>({ date: '', type: '', severity: 'Low', status: 'Open', reportable: 'No', description: '' });
  const [searchQuery, setSearchQuery] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [rawDescription, setRawDescription] = useState('');

  useEffect(() => {
    const unsubscribe = dbService.subscribeToCollection('incidents', (data) => {
      setIncidents(data as Incident[]);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const filteredIncidents = incidents.filter(incident => 
    incident.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
    incident.status.toLowerCase().includes(searchQuery.toLowerCase()) ||
    incident.severity.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleReport = async () => {
    if (!newIncident.date || !newIncident.type) return;
    await dbService.add('incidents', newIncident);
    setNewIncident({ date: '', type: '', severity: 'Low', status: 'Open', reportable: 'No', description: '' });
    setRawDescription('');
    setIsDialogOpen(false);
  };

  const handleAIAnalyze = async () => {
    if (!rawDescription) return;
    setIsAnalyzing(true);
    
    const prompt = `Analyze this incident description and output ONLY a JSON object with the following fields extracted or inferred:
- date: YYYY-MM-DD format if mentioned, otherwise leave empty string.
- type: A short 2-4 word classification of the incident type.
- severity: Must be exactly one of: "Low", "Medium", "High", "Critical".
- reportable: "Yes" if it likely requires mandatory reporting to the NDIS Commission (e.g. serious injury, abuse), otherwise "No".
- description: A professional, objective and structured summary of the incident.

Raw description:
"${rawDescription}"`;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });
      
      const structuredData = JSON.parse(response.text || '{}');
      setNewIncident({
        date: structuredData.date || new Date().toISOString().split('T')[0],
        type: structuredData.type || 'General Incident',
        severity: structuredData.severity || 'Low',
        status: 'Open',
        reportable: structuredData.reportable || 'No',
        description: structuredData.description || rawDescription
      });

      auditLogger.log('default-tenant', auth.currentUser?.uid || 'anonymous', 'AI_GENERATION', 'INCIDENT_REPORT', {
        action: 'handleAIAnalyze',
        prompt: prompt,
        output: structuredData
      });
    } catch (error) {
      console.error("AI Analysis failed", error);
      auditLogger.log('default-tenant', auth.currentUser?.uid || 'anonymous', 'AI_GENERATION_ERROR', 'INCIDENT_REPORT', {
        action: 'handleAIAnalyze',
        prompt: prompt,
        error: String(error)
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Incident Management</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger render={<Button variant="destructive" />}>
            <Plus className="w-4 h-4 mr-2" /> Report Incident
          </DialogTrigger>
          <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-indigo-600" />
                Report Incident
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-2">
              <div className="p-4 bg-indigo-50/50 rounded-lg border border-indigo-100 space-y-3">
                <label className="text-sm font-semibold text-indigo-900 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-indigo-600" /> AI Incident Assistant
                </label>
                <textarea 
                  className="w-full p-3 rounded-md border border-indigo-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                  rows={3}
                  placeholder="Describe what happened in your own words, and let AI structure the report..."
                  value={rawDescription}
                  onChange={(e) => setRawDescription(e.target.value)}
                />
                <Button 
                  onClick={handleAIAnalyze} 
                  disabled={!rawDescription || isAnalyzing}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white"
                >
                  {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Sparkles className="w-4 h-4 mr-2" />}
                  {isAnalyzing ? "Analyzing Incident..." : "Auto-Fill Fields"}
                </Button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-500 mb-1 block">Date of Incident</label>
                  <Input type="date" value={newIncident.date} onChange={e => setNewIncident({...newIncident, date: e.target.value})} />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500 mb-1 block">Incident Type</label>
                  <Input placeholder="e.g., General Incident" value={newIncident.type} onChange={e => setNewIncident({...newIncident, type: e.target.value})} />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500 mb-1 block">Formal Description</label>
                <textarea 
                  className="w-full p-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-slate-500" 
                  rows={3}
                  value={newIncident.description || ''} 
                  onChange={e => setNewIncident({...newIncident, description: e.target.value})}
                  placeholder="Structured description of the incident..."
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-500 mb-1 block">Severity</label>
                  <select 
                    className="w-full px-3 py-2 border rounded-md text-sm bg-white"
                    value={newIncident.severity} 
                    onChange={e => setNewIncident({...newIncident, severity: e.target.value as any})}
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500 mb-1 block">Status</label>
                  <select 
                    className="w-full px-3 py-2 border rounded-md text-sm bg-white"
                    value={newIncident.status} 
                    onChange={e => setNewIncident({...newIncident, status: e.target.value})}
                  >
                    <option value="Open">Open</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500 mb-1 block">NDIS Reportable</label>
                  <select 
                    className="w-full px-3 py-2 border rounded-md text-sm bg-white"
                    value={newIncident.reportable} 
                    onChange={e => setNewIncident({...newIncident, reportable: e.target.value as any})}
                  >
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                  </select>
                </div>
              </div>

              <Button onClick={handleReport} className="w-full mt-4" disabled={!newIncident.date || !newIncident.type}>
                Save Incident Report
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
      
      <Card className="p-6">
        <div className="flex gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search incidents..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-900 focus:bg-white transition-colors"
            />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                <th className="p-3 font-medium">Date</th>
                <th className="p-3 font-medium">Type</th>
                <th className="p-3 font-medium">Severity</th>
                <th className="p-3 font-medium">Status</th>
                <th className="p-3 font-medium">Reportable</th>
                <th className="p-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                    Loading incidents...
                  </td>
                </tr>
              ) : filteredIncidents.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500">
                    No incidents reported.
                  </td>
                </tr>
              ) : filteredIncidents.map((incident) => (
                <tr key={incident.id} className="border-b border-slate-100 dark:border-slate-800">
                  <td className="p-3">{incident.date}</td>
                  <td className="p-3 font-medium">{incident.type}</td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      incident.severity === 'Critical' ? 'bg-rose-100 text-rose-700' :
                      incident.severity === 'High' ? 'bg-orange-100 text-orange-700' :
                      incident.severity === 'Medium' ? 'bg-amber-100 text-amber-700' :
                      'bg-emerald-100 text-emerald-700'
                    }`}>
                      {incident.severity}
                    </span>
                  </td>
                  <td className="p-3">{incident.status}</td>
                  <td className="p-3">{incident.reportable}</td>
                  <td className="p-3"><Button variant="outline" size="sm">Review</Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
