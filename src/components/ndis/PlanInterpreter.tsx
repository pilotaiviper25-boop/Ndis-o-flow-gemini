import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import { interpretPlan, NDISPlanData } from '../../services/ndisPlanService';
import { Sparkles, Loader2, CheckCircle, AlertCircle } from 'lucide-react';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export const PlanInterpreter: React.FC = () => {
  const [text, setText] = useState('');
  const [result, setResult] = useState<NDISPlanData | null>(null);
  const [riskAssessment, setRiskAssessment] = useState<string | null>(null);
  const [isInterpreting, setIsInterpreting] = useState(false);

  const handleInterpret = async () => {
    if (!text) return;
    setIsInterpreting(true);
    try {
      const data = await interpretPlan(text);
      setResult(data);
      
      // Agentic Risk Assessment
      const prompt = `Analyze the NDIS plan data: ${JSON.stringify(data)}. Identify potential budget risks (e.g., high spending in one category, low remaining budget). Provide a brief risk assessment.`;
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt
      });
      setRiskAssessment(response.text || 'No risks identified.');
    } catch (error) {
      console.error('Plan interpretation failed:', error);
      alert('Failed to interpret plan. Please try again.');
    } finally {
      setIsInterpreting(false);
    }
  };

  return (
    <div className="card-3d p-6 space-y-6">
      <h2 className="text-xl font-bold text-slate-900">NDIS Plan Interpreter</h2>
      <textarea 
        placeholder="Paste NDIS plan text here..." 
        className="w-full h-40 p-4 rounded-xl border border-slate-300 focus:ring-2 focus:ring-slate-900 outline-none"
        value={text}
        onChange={e => setText(e.target.value)}
      />
      <button 
        onClick={handleInterpret}
        disabled={isInterpreting}
        className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-indigo-700 transition flex items-center gap-2"
      >
        {isInterpreting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
        Interpret Plan
      </button>

      {result && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-bold text-lg text-slate-900">{result.participantName}</h3>
          <p className="text-sm text-slate-600">Plan: {result.planStartDate} to {result.planEndDate}</p>
          <div className="space-y-2">
            {result.supportItems.map((item, index) => (
              <div key={index} className="flex justify-between p-3 bg-slate-50 rounded-lg text-sm">
                <span>{item.category}: {item.description}</span>
                <span className="font-bold">${item.budget}</span>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2 text-emerald-600 font-bold text-sm">
            <CheckCircle className="w-4 h-4" /> Please verify these details.
          </div>
          {riskAssessment && (
            <div className="bg-amber-50 p-4 rounded-lg border border-amber-200 space-y-2">
              <h4 className="font-bold text-sm text-amber-900 flex items-center gap-2">
                <AlertCircle className="w-4 h-4" /> Budget Risk Assessment
              </h4>
              <p className="text-sm text-amber-800">{riskAssessment}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
