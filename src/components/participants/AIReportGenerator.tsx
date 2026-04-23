import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Sparkles, FileText, Loader2, Copy, CheckCircle } from 'lucide-react';
import Markdown from 'react-markdown';
import { cn } from '@/lib/utils';

export function AIReportGenerator({ participant, notes, parsedData }: { participant: any, notes: any[], parsedData: any }) {
  const [reportType, setReportType] = useState('progress_report');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedReport, setGeneratedReport] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Initialize AI precisely with environment key
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

  const handleGenerate = async () => {
    setIsGenerating(true);
    setGeneratedReport(null);
    setCopied(false);

    try {
      // Create context string from data
      const context = `
Participant Name: ${participant?.fullName || participant?.name || 'Unknown'}
Status: ${participant?.status || 'Unknown'}
NDIS Number: ${participant?.planNumber || 'N/A'}

Participant Goals:
${JSON.stringify(parsedData?.goals || participant?.goals || [], null, 2)}

Support Budget/Items:
${JSON.stringify(parsedData?.supportItems || [], null, 2)}

Recent Progress Notes / History:
${JSON.stringify(notes.map((n: any) => ({
  date: n.createdAt || n.date,
  content: n.content,
  category: n.category
})), null, 2)}
      `;

      let promptInstructions = "";
      if (reportType === "progress_report") {
        promptInstructions = "Generate a comprehensive NDIS Progress Report draft. Analyze the recent progress notes against the participant's goals. Summarize achievements, identify areas needing more focus, and suggest relevant NDIS support items to utilize from their budget based on their history.";
      } else if (reportType === "end_of_service") {
        promptInstructions = "Generate an End of Service / Plan Reassessment Report. Summarize the overall trajectory of the participant based on their notes, whether goals were met, outstanding risks, and recommendations for their next NDIS plan.";
      } else if (reportType === "incident_summary") {
        promptInstructions = "Generate an Incident Summary Report. Filter the notes for any incidents, risks, or concerning behaviors. Summarize these clearly for management review and cross-reference which goals these incidents might impact.";
      }

      const prompt = `
You are an expert NDIS Support Coordinator and highly professional medical writer.
Based on the following participant data, ${promptInstructions}

Use clear markdown formatting with distinct headings. Be objective, professional, and maintain strict NDIS compliance in your language. 
Do not hallucinate data that is not present in the notes. If there are not enough notes to form a strong conclusion, state that explicitly.

DATA CONTEXT:
${context}
      `;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

      setGeneratedReport(response.text || 'Failed to generate report text.');
    } catch (error) {
      console.error('Error generating report:', error);
      alert('An error occurred during AI report generation. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    if (generatedReport) {
      navigator.clipboard.writeText(generatedReport);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-indigo-500" /> AI Report Generator
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Analyze {notes.length} progress notes, goals, and budgets to instantly draft professional compliance reports.
          </p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
        <label className="text-sm font-bold text-slate-700 whitespace-nowrap">Report Type:</label>
        <select 
          value={reportType} 
          onChange={(e) => setReportType(e.target.value)}
          className="flex-1 bg-white border border-slate-200 text-slate-900 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 font-medium"
        >
          <option value="progress_report">NDIS Progress Report & Recommendations</option>
          <option value="end_of_service">Plan Reassessment / End of Service</option>
          <option value="incident_summary">Incident & Risk Summary</option>
        </select>
        <button
          onClick={handleGenerate}
          disabled={isGenerating || notes.length === 0}
          className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <FileText className="w-5 h-5" />}
          {isGenerating ? 'Analyzing Data...' : 'Generate Draft'}
        </button>
      </div>
      
      {notes.length === 0 && (
         <div className="p-4 bg-amber-50 text-amber-700 border border-amber-200 rounded-xl text-sm font-medium">
           No progress notes available for this participant to analyze. Please add notes first.
         </div>
      )}

      {generatedReport && (
        <div className="mt-8 border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="bg-slate-50 px-6 py-3 border-b border-slate-200 flex items-center justify-between">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-500" /> Generated Draft
            </h3>
            <button 
              onClick={handleCopy}
              className="text-slate-500 hover:text-slate-900 flex items-center gap-1.5 text-xs font-bold transition-colors"
            >
              {copied ? <CheckCircle className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied' : 'Copy Text'}
            </button>
          </div>
          <div className="p-6 sm:p-8 bg-white prose prose-slate prose-indigo max-w-none">
            <div className="markdown-body">
              <Markdown>{generatedReport}</Markdown>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
