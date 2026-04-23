import React, { useState, useEffect } from 'react';
import { BarChart3, Download, Filter, Loader2, Plus, Sparkles, Receipt } from 'lucide-react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { dbService } from '../services/db';
import { GoogleGenAI } from "@google/genai";
import { auditLogger } from '../services/auditLogger';
import { auth } from '../firebase';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

interface SpendingRecord {
  id: string;
  category: string;
  amount: string;
  percentage: number;
  trend: 'up' | 'down' | 'stable';
}

const NDIS_CATEGORIES = [
  "Assistance with Daily Life",
  "Transport",
  "Consumables",
  "Assistance with Social & Community Participation",
  "Assistive Technology",
  "Home Modifications",
  "Coordination of Supports",
  "Improved Living Arrangements",
  "Increased Social and Community Participation",
  "Finding and Keeping a Job",
  "Improved Relationships",
  "Improved Health and Wellbeing",
  "Improved Learning",
  "Improved Life Choices",
  "Improved Daily Living",
  "Other"
];

export function Spending() {
  const [records, setRecords] = useState<SpendingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Transaction Entry State
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [isCategorizing, setIsCategorizing] = useState(false);

  useEffect(() => {
    const unsubscribe = dbService.subscribeToCollection('spending', (data) => {
      setRecords(data as SpendingRecord[]);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleAutoCategorize = async () => {
    if (!description) return;
    setIsCategorizing(true);
    
    const prompt = `Categorize the following spending description into one of the standard NDIS support categories. 
        Description: "${description}"
        
        Valid NDIS Categories:
        ${NDIS_CATEGORIES.map(c => `- ${c}`).join('\n')}
        
        Return ONLY the exact category name as plain text, nothing else.`;
        
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });
      
      const suggested = response.text?.trim() || 'Other';
      
      auditLogger.log('default-tenant', auth.currentUser?.uid || 'anonymous', 'AI_GENERATION', 'BUDGET_CATEGORIZATION', {
        action: 'handleAutoCategorize',
        prompt: prompt,
        output: suggested
      });
      
      // Ensure it matches one of our categories, otherwise default to Other
      if (NDIS_CATEGORIES.includes(suggested)) {
        setCategory(suggested);
      } else {
        setCategory('Other');
      }
    } catch (error) {
      console.error("Categorization failed", error);
      auditLogger.log('default-tenant', auth.currentUser?.uid || 'anonymous', 'AI_GENERATION_ERROR', 'BUDGET_CATEGORIZATION', {
        action: 'handleAutoCategorize',
        prompt: prompt,
        error: String(error)
      });
      setCategory('Other');
    } finally {
      setIsCategorizing(false);
    }
  };

  const handleSaveTransaction = async () => {
    if (!description || !amount || !category) return;
    
    // In a real app, we would save the transaction and recalculate the spending aggregates.
    // For this demo, we'll just add a dummy aggregate record or update an existing one.
    const existing = records.find(r => r.category === category);
    if (existing) {
      const currentAmount = parseFloat(existing.amount.replace(/[^0-9.-]+/g,""));
      const newAmount = currentAmount + parseFloat(amount);
      await dbService.update('spending', existing.id, {
        amount: `$${newAmount.toFixed(2)}`
      });
    } else {
      await dbService.add('spending', {
        category,
        amount: `$${parseFloat(amount).toFixed(2)}`,
        percentage: 0, 
        trend: 'stable'
      });
    }
    
    setIsAddOpen(false);
    setDescription('');
    setAmount('');
    setCategory('');
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Spending Report</h1>
        <div className="flex gap-2">
          <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger render={<Button className="bg-indigo-600 hover:bg-indigo-700 text-white" />}>
                <Plus className="w-4 h-4 mr-2" /> Add Transaction
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Receipt className="w-5 h-5 text-indigo-600" />
                  Log Expense & Auto-Categorize
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div>
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Description / Bank Statement Text</label>
                  <div className="flex gap-2 mt-1">
                    <Input 
                      placeholder="e.g. Wheelchair repair at Mobility Plus" 
                      value={description} 
                      onChange={e => setDescription(e.target.value)} 
                    />
                    <Button 
                      variant="secondary" 
                      onClick={handleAutoCategorize}
                      disabled={isCategorizing || !description}
                      className="shrink-0 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200"
                    >
                      {isCategorizing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2 text-indigo-500" />}
                      {isCategorizing ? '' : 'AI Suggest'}
                    </Button>
                  </div>
                </div>
                
                <div>
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Amount ($)</label>
                  <Input 
                    type="number" 
                    placeholder="0.00" 
                    value={amount} 
                    onChange={e => setAmount(e.target.value)} 
                    className="mt-1"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">NDIS Support Category</label>
                  <select 
                    className="w-full mt-1 px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-md bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={category}
                    onChange={e => setCategory(e.target.value)}
                  >
                    <option value="" disabled>Select a category...</option>
                    {NDIS_CATEGORIES.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  {category && (
                    <p className="text-xs text-emerald-600 mt-2 flex items-center gap-1">
                      <Sparkles className="w-3 h-3" /> AI suggested category applied
                    </p>
                  )}
                </div>

                <Button onClick={handleSaveTransaction} className="w-full mt-4" disabled={!description || !amount || !category}>
                  Save Transaction
                </Button>
              </div>
            </DialogContent>
          </Dialog>
          <Button variant="outline"><Filter className="w-4 h-4 mr-2" /> Filter</Button>
          <Button variant="outline"><Download className="w-4 h-4 mr-2" /> Export PDF</Button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <Card className="p-6 flex flex-col justify-center items-center h-64 border-2 border-dashed border-slate-200 dark:border-slate-800">
          <BarChart3 className="w-12 h-12 text-slate-300 mb-4" />
          <p className="text-slate-500 font-medium">Spending by Category Chart</p>
          <p className="text-xs text-slate-400">(Visualization Placeholder)</p>
        </Card>
        <Card className="p-6 flex flex-col justify-center items-center h-64 border-2 border-dashed border-slate-200 dark:border-slate-800">
          <BarChart3 className="w-12 h-12 text-slate-300 mb-4" />
          <p className="text-slate-500 font-medium">Monthly Trend Chart</p>
          <p className="text-xs text-slate-400">(Visualization Placeholder)</p>
        </Card>
      </div>

      <Card className="p-6">
        <h2 className="text-xl font-bold mb-4 text-slate-900 dark:text-white">Spending Breakdown</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                <th className="p-3 font-medium">Category</th>
                <th className="p-3 font-medium">Amount Spent</th>
                <th className="p-3 font-medium">% of Total</th>
                <th className="p-3 font-medium">Trend</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-slate-500">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                    Loading spending data...
                  </td>
                </tr>
              ) : records.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-slate-500">
                    No spending data found.
                  </td>
                </tr>
              ) : records.map((record) => (
                <tr key={record.id} className="border-b border-slate-100 dark:border-slate-800">
                  <td className="p-3 font-medium text-slate-900 dark:text-white">{record.category}</td>
                  <td className="p-3 text-slate-700 dark:text-slate-300">{record.amount}</td>
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2 max-w-[100px]">
                        <div className="bg-indigo-600 h-2 rounded-full" style={{ width: `${record.percentage}%` }}></div>
                      </div>
                      <span className="text-xs text-slate-500">{record.percentage}%</span>
                    </div>
                  </td>
                  <td className="p-3">
                    <span className={`text-xs font-medium ${
                      record.trend === 'up' ? 'text-rose-500' :
                      record.trend === 'down' ? 'text-emerald-500' :
                      'text-slate-500'
                    }`}>
                      {record.trend === 'up' ? '↑ Increasing' : record.trend === 'down' ? '↓ Decreasing' : '→ Stable'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
