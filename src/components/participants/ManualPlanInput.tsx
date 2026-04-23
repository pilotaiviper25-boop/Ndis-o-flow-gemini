import React, { useState } from 'react';
import { PlanData } from './PlanDetails';
import { FilePlus, Calendar, CreditCard } from 'lucide-react';

export const ManualPlanInput: React.FC<{ onSave: (data: PlanData) => void }> = ({ onSave }) => {
  const [data, setData] = useState<PlanData>({
    documentType: 'Manual NDIS Plan',
    supportItems: [{ name: '', budget: 0, usage: 0, category: '' }]
  });

  const handleSave = () => {
    onSave(data);
  };

  return (
    <div className="bg-white p-8 rounded-3xl border-2 border-slate-200 shadow-sm space-y-6 mt-6">
      <div className="flex items-center gap-3 mb-2">
        <div className="p-2 bg-indigo-100 text-indigo-600 rounded-xl">
          <FilePlus className="w-6 h-6" />
        </div>
        <h3 className="font-extrabold text-xl text-slate-900 tracking-tight">Manual Plan Entry</h3>
      </div>
      
      <div className="space-y-4">
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
            <CreditCard className="w-4 h-4" />
            Plan Number
          </label>
          <input 
            placeholder="e.g. 123456789" 
            className="w-full p-3 border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-0 transition-colors font-medium text-slate-900" 
            onChange={e => setData({...data, planNumber: e.target.value})} 
          />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Start Date
            </label>
            <input 
              type="date" 
              className="w-full p-3 border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-0 transition-colors font-medium text-slate-900" 
              onChange={e => setData({...data, startDate: e.target.value})} 
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              End Date
            </label>
            <input 
              type="date" 
              className="w-full p-3 border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-0 transition-colors font-medium text-slate-900" 
              onChange={e => setData({...data, endDate: e.target.value})} 
            />
          </div>
        </div>
      </div>

      <div className="pt-4">
        <button 
          onClick={handleSave} 
          className="w-full md:w-auto bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-700 transition-colors shadow-sm"
        >
          Save Plan Details
        </button>
      </div>
    </div>
  );
};
