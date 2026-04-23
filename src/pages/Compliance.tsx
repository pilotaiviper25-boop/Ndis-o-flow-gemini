import { useState, useEffect } from 'react';
import { dbService } from '../services/db';
import { Loader2, Plus, Sparkles, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { GoogleGenAI } from "@google/genai";
import { auditLogger } from '../services/auditLogger';
import { auth } from '../firebase';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export function Compliance() {
  const [file, setFile] = useState<File | null>(null);
  const [docType, setDocType] = useState<string>('Privacy Policy');
  const [isUploading, setIsUploading] = useState(false);
  const [procedures, setProcedures] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newProcedure, setNewProcedure] = useState({ title: '', description: '' });
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const [scanResult, setScanResult] = useState<{ breaches: string[], compliant: boolean, summary: string } | null>(null);

  useEffect(() => {
    const unsubscribe = dbService.subscribeToCollection('procedures', (data) => {
      setProcedures(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleUpload = async () => {
    if (!file) return;
    setIsUploading(true);
    setScanResult(null);

    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64Data = (reader.result as string).split(',')[1];
        
        const prompt = `Analyze this document for NDIS compliance. Identify any potential compliance breaches or missing required elements.
Return ONLY a structured JSON object with this exact shape:
{
  "compliant": boolean (true if generally compliant, false if breaches found),
  "breaches": string[] (array of issues found. Empty array if none),
  "summary": string (brief explanation of the compliance status)
}`;

        try {
          const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: [
              {
                inlineData: {
                  data: base64Data,
                  mimeType: file.type || "text/plain"
                }
              },
              { text: prompt }
            ],
            config: { responseMimeType: "application/json" }
          });

          const result = JSON.parse(response.text || '{}');
          setScanResult({
            compliant: result.compliant || false,
            breaches: result.breaches || [],
            summary: result.summary || "Failed to generate a readable summary."
          });

          auditLogger.log('default-tenant', auth.currentUser?.uid || 'anonymous', 'AI_GENERATION', 'COMPLIANCE_SCAN', {
            action: 'scanDocument',
            documentName: file.name,
            output: result
          });

          // Normally save the file to cloud storage and create a record here
          await dbService.add('procedures', { title: file.name, description: result.summary, type: docType });
        } catch (error) {
          console.error("AI Scan Failed", error);
          alert("Failed to analyze document. Ensure the file type is supported and try again.");
          auditLogger.log('default-tenant', auth.currentUser?.uid || 'anonymous', 'AI_GENERATION_ERROR', 'COMPLIANCE_SCAN', {
            action: 'scanDocument',
            documentName: file.name,
            error: String(error)
          });
        } finally {
          setIsUploading(false);
        }
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error("File Read Error", err);
      setIsUploading(false);
    }
  };

  const handleAddProcedure = async () => {
    if (newProcedure.title && newProcedure.description) {
      await dbService.add('procedures', newProcedure);
      setNewProcedure({ title: '', description: '' });
      setIsDialogOpen(false);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">Compliance & Procedures</h1>
      <p className="text-gray-500">Manage your NDIS compliance documentation and operational procedures.</p>
      
      <div className="bg-slate-50/80 p-6 rounded-2xl border-2 border-slate-900 space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="w-5 h-5 text-indigo-600" />
          <h2 className="text-xl font-bold">AI Document Scanner</h2>
        </div>
        <p className="text-sm text-slate-600 mb-4">Upload policies or event logs. Our AI will automatically scan for NDIS compliance breaches.</p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input type="file" onChange={(e) => setFile(e.target.files?.[0] || null)} className="md:col-span-1 p-2 border-2 border-slate-900 rounded-lg bg-white" />
          <select value={docType} onChange={(e) => setDocType(e.target.value)} className="p-2 border-2 border-slate-900 rounded-lg bg-white">
            <option value="Privacy Policy">Privacy Policy</option>
            <option value="Terms of Service">Terms of Service</option>
            <option value="Incident Log">Incident Log</option>
            <option value="NDIS Compliance">NDIS Compliance</option>
          </select>
          <button 
            onClick={handleUpload}
            disabled={!file || isUploading}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-indigo-700 transition disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isUploading && <Loader2 className="w-4 h-4 animate-spin" />}
            {isUploading ? 'Scanning Document...' : 'Scan & Archive'}
          </button>
        </div>

        {scanResult && (
          <div className={`mt-6 p-4 rounded-xl border-2 ${scanResult.compliant ? 'border-emerald-200 bg-emerald-50' : 'border-rose-200 bg-rose-50'}`}>
            <div className="flex items-center gap-3 mb-2">
              {scanResult.compliant ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-600" />
              ) : (
                <AlertCircle className="w-6 h-6 text-rose-600" />
              )}
              <h3 className={`font-bold ${scanResult.compliant ? 'text-emerald-900' : 'text-rose-900'}`}>
                {scanResult.compliant ? 'No Breaches Detected' : 'Potential Breaches Identified'}
              </h3>
            </div>
            <p className="text-sm font-medium mb-3">{scanResult.summary}</p>
            {scanResult.breaches.length > 0 && (
              <ul className="list-disc pl-5 space-y-1 text-sm text-rose-800">
                {scanResult.breaches.map((breach, i) => (
                  <li key={i}>{breach}</li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-50/80 p-6 rounded-2xl border-2 border-slate-900">
          <h2 className="text-xl font-bold mb-4">Policy Documents</h2>
          <p className="text-gray-600 mb-4">Manage your uploaded compliance documents.</p>
        </div>
        <div className="bg-slate-50/80 p-6 rounded-2xl border-2 border-slate-900 flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">Operational Procedures</h2>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger render={<Button size="sm" className="bg-slate-900 text-white hover:bg-slate-800" />}>
                <Plus className="w-4 h-4 mr-2" /> Add
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Procedure</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <Input 
                    placeholder="Procedure Title" 
                    value={newProcedure.title} 
                    onChange={(e) => setNewProcedure({...newProcedure, title: e.target.value})}
                  />
                  <textarea 
                    placeholder="Procedure Description" 
                    value={newProcedure.description} 
                    onChange={(e) => setNewProcedure({...newProcedure, description: e.target.value})}
                    className="w-full p-2 border rounded-md"
                    rows={4}
                  />
                  <Button onClick={handleAddProcedure} className="w-full bg-slate-900 text-white hover:bg-slate-800">
                    Save Procedure
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
          <div className="space-y-4 flex-1 overflow-y-auto">
            {loading ? (
              <div className="flex justify-center p-4"><Loader2 className="w-6 h-6 animate-spin text-slate-400" /></div>
            ) : procedures.length === 0 ? (
              <p className="text-slate-500">No procedures found.</p>
            ) : (
              procedures.map((proc) => (
                <div key={proc.id} className="bg-white p-4 rounded-lg border border-slate-200">
                  <h3 className="font-bold">{proc.title}</h3>
                  <p className="text-sm text-gray-600">{proc.description}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
