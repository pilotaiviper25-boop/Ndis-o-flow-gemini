import React, { useState, useEffect } from 'react';
import { Sparkles, Loader2, MapPin, Calendar, User } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { dbService } from '../services/db';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

interface Suggestion {
  workerName: string;
  matchScore: number;
  rationale: string;
}

export function Rostering() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [staffList, setStaffList] = useState<any[]>([]);

  useEffect(() => {
    const unsubscribe = dbService.subscribeToCollection('staff', (data) => {
      setStaffList(data);
    });
    return () => unsubscribe();
  }, []);

  const generateSuggestions = async () => {
    setIsGenerating(true);
    try {
      // Use real staff data if available, otherwise fallback to generic
      const availableWorkers = staffList.length > 0 
        ? staffList.map(s => ({ name: s.name, role: s.role, status: s.status }))
        : [
            { name: "Alice", availability: "Mon-Fri", location: "5km away" },
            { name: "Bob", availability: "Sat-Sun", location: "15km away" },
            { name: "Charlie", availability: "Mon-Wed", location: "2km away" }
          ];

      const context = {
        participantNeeds: "High support needs, requires experience with mobility assistance.",
        availableWorkers
      };

      const prompt = `Suggest optimal support worker assignments for a participant with: ${context.participantNeeds}. 
      Available workers: ${JSON.stringify(context.availableWorkers)}.
      Provide 3 suggestions with a match score (0-100) and a detailed, personalized rationale. 
      The rationale MUST explicitly explain:
      1. Specific skill alignments (e.g., experience with mobility, specific certifications).
      2. Availability advantages (e.g., matches preferred days/times).
      3. Proximity benefits (e.g., short commute time).
      Return as a JSON array of objects with fields: workerName, matchScore, rationale.`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });

      setSuggestions(JSON.parse(response.text || '[]'));
    } catch (error) {
      console.error('Suggestion generation failed:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold text-slate-900">Rostering & Matching</h1>
      <button 
        onClick={generateSuggestions}
        disabled={isGenerating}
        className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-indigo-700 transition flex items-center gap-2"
      >
        {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
        Generate AI Assignments
      </button>

      <div className="space-y-4">
        {suggestions.map((s, i) => (
          <div key={i} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-2">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-lg flex items-center gap-2"><User className="w-5 h-5 text-indigo-600" /> {s.workerName}</h3>
              <span className="bg-indigo-100 text-indigo-800 font-bold px-3 py-1 rounded-full text-sm">{s.matchScore}% Match</span>
            </div>
            <p className="text-sm text-slate-600">{s.rationale}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
