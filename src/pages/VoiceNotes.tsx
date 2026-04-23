import React, { useState, useRef, useEffect } from 'react';
import { Mic, Square, Loader2, FileText, Sparkles, Edit2, Save, CheckCircle2, User, AlertTriangle, Activity } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { dbService } from '../services/db';
import { auditLogger } from '../services/auditLogger';
import { auth } from '../firebase';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

interface Participant {
  id: string;
  fullName: string;
}

export function VoiceNotes() {
  const [isRecording, setIsRecording] = useState(false);
  const [transcription, setTranscription] = useState('');
  const [isTranscribing, setIsTranscribing] = useState(false);
  
  const [structuredData, setStructuredData] = useState<any>(null);
  const [isStructuring, setIsStructuring] = useState(false);

  const [participants, setParticipants] = useState<Participant[]>([]);
  const [selectedParticipantId, setSelectedParticipantId] = useState<string>('');

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    // Load participants for the dropdown
    const loadParticipants = async () => {
      try {
        const pList = await dbService.getAll('participants');
        setParticipants(pList as Participant[]);
      } catch (err) {
        console.error("Failed to load participants", err);
      }
    };
    loadParticipants();
  }, []);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];
      
      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        await transcribeAudio(audioBlob);
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Microphone access denied or error:", err);
      alert("Could not access microphone.");
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setIsRecording(false);
  };

  const transcribeAudio = async (audioBlob: Blob) => {
    setIsTranscribing(true);
    setTranscription('');
    setStructuredData(null);
    try {
      const reader = new FileReader();
      reader.readAsDataURL(audioBlob);
      reader.onloadend = async () => {
        const base64Audio = reader.result as string;
        const base64String = base64Audio.split(',')[1];
        
        try {
          const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: [
              {
                inlineData: {
                  data: base64String,
                  mimeType: audioBlob.type
                }
              },
              "Transcribe the following audio accurately. Just provide the raw text."
            ]
          });
          
          const outputText = response.text || 'No transcription generated.';
          setTranscription(outputText);

          auditLogger.log('default-tenant', auth.currentUser?.uid || 'anonymous', 'AI_GENERATION', 'VOICE_TRANSCRIPTION', {
            action: 'transcribeAudio'
          });
        } catch (apiError) {
          console.error('Gemini API Error:', apiError);
          setTranscription('Error transcribing audio. Please try again.');
        } finally {
          setIsTranscribing(false);
        }
      };
    } catch (error) {
      console.error('Transcription failed', error);
      setIsTranscribing(false);
    }
  };

  const generateNDISNote = async () => {
    if (!transcription) return;
    setIsStructuring(true);

    const prompt = `You are a strict NDIS compliance assistant. Your job is to take the following rough voice transcription from a support worker and convert it into a highly professional, structured NDIS progress note OR incident report.

Categorize the note into one of the following exact types: "Incident", "Health & Safety", "Goal Progress", "Daily Living", "Community Access", or "General Support".

Return a JSON payload matching this structure perfectly. Do not include markdown wrappers, just raw JSON:
{
  "type": "Progress Note" | "Incident Report",
  "category": "The selected category",
  "situation": "Detailed description of what happened or the context.",
  "action": "Actions taken by the support worker.",
  "outcome": "The outcome, response of the participant, or follow-up required.",
  "risksIdentified": "Any risks noted (or 'None identified')",
  "sentiment": "Positive" | "Neutral" | "Negative"
}

Raw Transcription:
"${transcription}"`;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        config: {
          responseMimeType: "application/json",
        }
      });
      
      let parsedData: any = {};
      try {
        parsedData = JSON.parse(response.text || '{}');
        setStructuredData(parsedData);
      } catch (parseError) {
        console.error('JSON Parse Error', parseError);
        alert("Failed to parse the AI output correctly.");
      }

      auditLogger.log('default-tenant', auth.currentUser?.uid || 'anonymous', 'AI_GENERATION', 'NDIS_NOTE_STRUCTURE', {
        action: 'generateNDISNote'
      });
    } catch (error) {
      console.error('Structuring failed', error);
      alert('Failed to structure the note using AI.');
    } finally {
      setIsStructuring(false);
    }
  };

  const handleSaveToDatabase = async () => {
    if (!structuredData) return;
    if (!selectedParticipantId) {
      alert("Please select a participant before saving.");
      return;
    }

    try {
      // Build a unified content string from the structured state for the standard notes table
      const formattedContent = `[${structuredData.type}] ${structuredData.category}
Situation: ${structuredData.situation}
Action: ${structuredData.action}
Outcome: ${structuredData.outcome}
Risks: ${structuredData.risksIdentified}`;

      const entity = {
        participantId: selectedParticipantId,
        content: formattedContent,
        category: structuredData.category,
        type: structuredData.type,
        date: new Date().toISOString(),
        status: 'Finalized',
        sentiment: structuredData.sentiment,
        rawTranscription: transcription
      };

      if (structuredData.type === 'Incident Report') {
        // Also fire off an incident record if it's an incident
        await dbService.add('incidents', {
          ...entity,
          status: 'Under Investigation',
          description: formattedContent
        });
      }

      await dbService.add('notes', entity);
      
      alert('Success! Note formally saved to the CRM.');
      setStructuredData(null);
      setTranscription('');
      setSelectedParticipantId('');
    } catch (error) {
      console.error('Failed to save to database:', error);
      alert('Could not save note securely.');
    }
  };

  const updateStructuredField = (field: string, value: string) => {
    setStructuredData((prev: any) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="p-4 sm:p-8 max-w-5xl mx-auto space-y-8 min-h-screen">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Voice to NDIS Notes</h1>
        <p className="text-slate-500 font-medium mt-2 max-w-2xl">
          Capture hands-free voice updates. Our AI will automatically transcribe and restructure your words into formalized, compliance-ready NDIS logs.
        </p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        
        {/* Left Column: Capture & Transcript */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-3xl border-2 border-slate-200 shadow-sm flex flex-col items-center justify-center py-10 space-y-6">
            <div className={`relative flex items-center justify-center ${isRecording ? 'animate-pulse' : ''}`}>
              <div className={`absolute inset-0 rounded-full blur-xl ${isRecording ? 'bg-rose-500/30' : 'bg-indigo-500/10'}`}></div>
              <button 
                onClick={isRecording ? stopRecording : startRecording}
                className={`relative w-24 h-24 rounded-full flex items-center justify-center text-white transition-all shadow-md active:scale-95 ${
                  isRecording ? 'bg-rose-500 hover:bg-rose-600' : 'bg-indigo-600 hover:bg-indigo-700'
                }`}
              >
                {isRecording ? <Square className="w-8 h-8" /> : <Mic className="w-10 h-10" />}
              </button>
            </div>
            
            <div className="text-center">
              <p className="font-bold text-slate-900 text-lg">{isRecording ? 'Listening...' : 'Tap to Record'}</p>
              <p className="text-sm text-slate-500 font-medium">{isRecording ? 'Speak clearly into your microphone' : 'Capture progress, incidents, or daily living'}</p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border-2 border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-500" />
                Raw Input (Draft / Transcript)
              </h3>
            </div>
            
            <div className="relative">
              {isTranscribing ? (
                <div className="bg-slate-50 p-4 rounded-2xl min-h-[160px] flex items-center gap-3 text-indigo-600 justify-center font-medium border border-slate-200">
                  <Loader2 className="w-5 h-5 animate-spin" /> Transcribing audio...
                </div>
              ) : (
                <textarea
                  value={transcription}
                  onChange={(e) => setTranscription(e.target.value)}
                  placeholder="Tap the microphone above to speak, or simply start typing your rough notes here..."
                  className="w-full bg-slate-50 p-4 rounded-2xl min-h-[160px] text-slate-700 font-medium border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 placeholder:text-slate-400 leading-relaxed resize-y"
                />
              )}
            </div>

            {!isTranscribing && transcription.trim().length > 0 && !structuredData && (
              <button 
                onClick={generateNDISNote} 
                disabled={isStructuring}
                className="w-full py-3.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isStructuring ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5 text-amber-400" />}
                {isStructuring ? 'Structuring Note...' : 'Format with Deep Logic AI'}
              </button>
            )}
          </div>
        </div>

        {/* Right Column: Structured Output */}
        <div className="lg:col-span-3">
          {structuredData ? (
            <div className="bg-white rounded-3xl border-2 border-indigo-200 shadow-sm overflow-hidden flex flex-col h-full">
              
              <div className="bg-indigo-50 p-6 border-b border-indigo-100">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2 text-indigo-700 font-extrabold text-lg">
                    <Sparkles className="w-5 h-5" />
                    AI Structured Note
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                      structuredData.type === 'Incident Report' ? 'bg-rose-200 text-rose-800' : 'bg-emerald-200 text-emerald-800'
                    }`}>
                      {structuredData.type}
                    </span>
                    <span className="px-3 py-1 bg-white text-indigo-700 border border-indigo-200 rounded-full text-xs font-bold uppercase tracking-wider">
                      {structuredData.category}
                    </span>
                  </div>
                </div>

                {/* Participant Selector */}
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                    <User className="w-4 h-4 text-indigo-500" /> Link to Participant
                  </label>
                  <select 
                    value={selectedParticipantId}
                    onChange={(e) => setSelectedParticipantId(e.target.value)}
                    className="w-full p-3 rounded-xl border border-indigo-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 font-medium text-slate-800 outline-none"
                  >
                    <option value="">-- Select Participant --</option>
                    {participants.map(p => (
                      <option key={p.id} value={p.id}>{p.fullName || p.id}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="p-6 space-y-6 flex-1">
                {/* Editable Fields */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Situation / Context</label>
                  <textarea 
                    value={structuredData.situation}
                    onChange={(e) => updateStructuredField('situation', e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl min-h-[80px] focus:outline-none focus:border-indigo-400 font-medium text-slate-700"
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Actions Taken</label>
                  <textarea 
                    value={structuredData.action}
                    onChange={(e) => updateStructuredField('action', e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl min-h-[80px] focus:outline-none focus:border-indigo-400 font-medium text-slate-700"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Outcome & Response</label>
                  <textarea 
                    value={structuredData.outcome}
                    onChange={(e) => updateStructuredField('outcome', e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl min-h-[80px] focus:outline-none focus:border-indigo-400 font-medium text-slate-700"
                  />
                </div>
                
                <div className="flex gap-4">
                  <div className="flex-1 space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3 text-amber-500" /> Risks Identified
                    </label>
                    <input 
                      value={structuredData.risksIdentified}
                      onChange={(e) => updateStructuredField('risksIdentified', e.target.value)}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-400 font-medium text-slate-700 text-sm"
                    />
                  </div>
                  <div className="w-32 space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                      <Activity className="w-3 h-3" /> Sentiment
                    </label>
                    <select 
                      value={structuredData.sentiment}
                      onChange={(e) => updateStructuredField('sentiment', e.target.value)}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-400 font-bold text-slate-700 text-sm"
                    >
                      <option value="Positive">Positive</option>
                      <option value="Neutral">Neutral</option>
                      <option value="Negative">Negative</option>
                    </select>
                  </div>
                </div>

              </div>

              <div className="p-6 bg-slate-50 border-t border-slate-100 flex gap-3">
                <button 
                  onClick={() => setStructuredData(null)}
                  className="px-6 py-3 bg-white border-2 border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 transition-colors"
                >
                  Discard
                </button>
                <button 
                  onClick={handleSaveToDatabase}
                  className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 active:scale-[0.98]"
                >
                  <CheckCircle2 className="w-5 h-5" />
                  Save NDIS Record
                </button>
              </div>

            </div>
          ) : (
            <div className="h-full bg-slate-100/50 rounded-3xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center p-10 text-center min-h-[400px]">
              <Sparkles className="w-12 h-12 text-slate-300 mb-4" />
              <h3 className="text-xl font-bold text-slate-400 mb-2">AI Structure Preview</h3>
              <p className="text-slate-500 max-w-sm">
                Record or upload audio to watch the AI automatically categorize, format, and structure your transcription into strict NDIS standards.
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
