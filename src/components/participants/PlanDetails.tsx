import { Calendar, DollarSign, FileText, Activity, CreditCard, AlertTriangle } from 'lucide-react';

export interface PlanData {
  documentType: string;
  planNumber?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  totalBudget?: number | null;
  supportItems?: Array<{
    name: string;
    budget: number;
    usage: number;
    category: string;
  }> | null;
  budgetRisks?: Array<string> | null;
}

export function PlanDetails({ data, onUpdateBudget }: { data: PlanData, onUpdateBudget?: (itemName: string, newBudget: number) => void }) {
  return (
    <div className="bg-white rounded-3xl p-8 border-2 border-slate-200 shadow-sm mt-6 space-y-8">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start gap-6">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-indigo-100 text-indigo-600 rounded-2xl">
            <FileText className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">{data.documentType}</h2>
            {data.planNumber && (
              <div className="flex items-center gap-2 mt-1 text-slate-500 font-medium">
                <CreditCard className="w-4 h-4" />
                <span>Plan Number: {data.planNumber}</span>
              </div>
            )}
          </div>
        </div>
        
        {data.totalBudget && (
          <div className="bg-slate-50 border-2 border-slate-100 px-6 py-4 rounded-2xl text-right min-w-[200px]">
            <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">Total Budget</p>
            <p className="text-3xl font-extrabold text-indigo-600 flex items-center justify-end gap-1">
              <DollarSign className="w-6 h-6" />
              {data.totalBudget.toLocaleString()}
            </p>
          </div>
        )}
      </div>

      {/* Dates Section */}
      {(data.startDate || data.endDate) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {data.startDate && (
            <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100">
              <div className="p-2 bg-white rounded-xl shadow-sm border border-slate-100">
                <Calendar className="w-5 h-5 text-slate-400" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Start Date</p>
                <p className="font-bold text-slate-900">{data.startDate}</p>
              </div>
            </div>
          )}
          {data.endDate && (
            <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100">
              <div className="p-2 bg-white rounded-xl shadow-sm border border-slate-100">
                <Calendar className="w-5 h-5 text-slate-400" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">End Date</p>
                <p className="font-bold text-slate-900">{data.endDate}</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Budget Risks Section */}
      {data.budgetRisks && data.budgetRisks.length > 0 && (
        <div className="bg-rose-50 border-2 border-rose-100 p-6 rounded-2xl space-y-4">
          <div className="flex items-center gap-2 text-rose-700">
            <AlertTriangle className="w-5 h-5" />
            <h3 className="text-lg font-bold">Potential Budget Risks</h3>
          </div>
          <ul className="space-y-2">
            {data.budgetRisks.map((risk, index) => (
              <li key={index} className="flex items-start gap-3 text-rose-800 bg-white p-3 rounded-xl shadow-sm border border-rose-100">
                <span className="shrink-0 w-1.5 h-1.5 rounded-full bg-rose-400 mt-2"></span>
                <span className="text-sm font-medium leading-relaxed">{risk}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Support Items Section */}
      {data.supportItems && data.supportItems.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-6">
            <Activity className="w-5 h-5 text-slate-400" />
            <h3 className="text-lg font-bold text-slate-900">Support Items & Usage</h3>
          </div>
          
          <div className="grid grid-cols-1 gap-4">
            {data.supportItems.map((item, i) => {
              const usage = item.usage || 0;
              const percentage = item.budget > 0 ? Math.min(100, (usage / item.budget) * 100) : 0;
              const isWarning = percentage > 85;
              
              return (
                <div key={i} className="p-5 bg-white border-2 border-slate-100 rounded-2xl hover:border-indigo-100 transition-colors space-y-4 shadow-sm">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                      <p className="font-bold text-slate-900 text-lg">{item.name}</p>
                      <span className="inline-block mt-1 px-2.5 py-1 bg-slate-100 text-slate-600 text-xs font-bold rounded-md uppercase tracking-wider">
                        {item.category}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-3 bg-slate-50 p-2 rounded-xl border border-slate-100">
                      <div className="text-right">
                        <p className="text-xs font-bold text-slate-400 uppercase">Budget</p>
                      </div>
                      {onUpdateBudget ? (
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-bold">$</span>
                          <input
                            type="number"
                            value={item.budget}
                            onChange={(e) => onUpdateBudget(item.name, parseFloat(e.target.value) || 0)}
                            className="w-32 pl-7 pr-3 py-2 rounded-lg border-2 border-slate-200 focus:border-indigo-500 focus:ring-0 text-right font-bold text-slate-900 bg-white transition-colors"
                          />
                        </div>
                      ) : (
                        <p className="font-extrabold text-slate-900 text-lg">${(item.budget || 0).toLocaleString()}</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm font-medium">
                      <span className="text-slate-500">Used: <span className="text-slate-900 font-bold">${usage.toLocaleString()}</span></span>
                      <span className={isWarning ? "text-amber-600 font-bold" : "text-indigo-600 font-bold"}>
                        {percentage.toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden border border-slate-200">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${isWarning ? 'bg-amber-500' : 'bg-indigo-500'}`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
