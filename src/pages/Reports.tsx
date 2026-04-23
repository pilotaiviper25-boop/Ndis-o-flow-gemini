import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Loader2, AlertCircle, Sparkles } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { dbService } from '../services/db';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export function Reports() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [insights, setInsights] = useState<string[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  useEffect(() => {
    const unsubscribe = dbService.subscribeToCollection('reports_data', (fetchedData) => {
      setData(fetchedData);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const analyzeData = async () => {
    setIsAnalyzing(true);
    try {
      const prompt = `Analyze this support hours data: ${JSON.stringify(data)}. Provide 3 concise, actionable insights or trends in a JSON array of strings.`;
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });
      const insightsArray = JSON.parse(response.text || '[]');
      setInsights(insightsArray);
    } catch (err) {
      console.error('Analysis failed:', err);
      setError('Failed to generate insights');
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (loading) return <div className="flex justify-center p-10"><Loader2 className="animate-spin w-8 h-8" /></div>;
  if (error) return <div className="text-red-600 p-10 flex items-center gap-2"><AlertCircle /> {error}</div>;

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      <h1 className="text-3xl font-bold text-slate-900">Operational Reports</h1>
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <h2 className="text-lg font-bold mb-4">Support Hours by Category</h2>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="category" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="hours" fill="#0891b2" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-bold">AI Operational Insights</h2>
          <button 
            onClick={analyzeData} 
            disabled={isAnalyzing}
            className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-lg font-bold hover:bg-slate-800 transition disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4" />
            {isAnalyzing ? 'Analyzing...' : 'Generate Insights'}
          </button>
        </div>
        {insights.length > 0 && (
          <ul className="list-disc pl-5 space-y-2 text-slate-700">
            {insights.map((insight, i) => <li key={i}>{insight}</li>)}
          </ul>
        )}
      </div>
    </div>
  );
}
