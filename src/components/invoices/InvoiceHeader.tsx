// src/components/invoices/InvoiceHeader.tsx
import React from 'react';
import { FileText, CheckCircle, Clock, AlertCircle, DollarSign } from 'lucide-react';

interface InvoiceHeaderProps {
  children?: React.ReactNode;
}

export const InvoiceHeader = ({ children }: InvoiceHeaderProps) => {
  const summary = [
    { label: 'Drafts', value: '12', icon: FileText, color: 'text-slate-500', bg: 'bg-slate-100' },
    { label: 'Submitted', value: '8', icon: Clock, color: 'text-amber-500', bg: 'bg-amber-100' },
    { label: 'Paid', value: '24', icon: CheckCircle, color: 'text-emerald-500', bg: 'bg-emerald-100' },
    { label: 'Overdue', value: '2', icon: AlertCircle, color: 'text-rose-500', bg: 'bg-rose-100' },
    { label: 'Total Value', value: '$124,500', icon: DollarSign, color: 'text-indigo-600', bg: 'bg-indigo-100' },
  ];

  return (
    <div className="flex flex-col gap-6 mb-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-950 tracking-tight">NDIS Invoices</h1>
          <p className="text-slate-500 mt-2 text-sm max-w-lg leading-relaxed">Manage participant invoices, NDIS claims, and automate your financial records intelligently.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {children}
        </div>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {summary.map((item) => (
          <div key={item.label} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow flex flex-col gap-3">
            <div className="flex items-center gap-2 text-slate-600">
              <div className={`p-1.5 rounded-lg ${item.bg}`}>
                <item.icon className={`w-4 h-4 ${item.color}`} />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider">{item.label}</span>
            </div>
            <p className="text-2xl font-black text-slate-900 tracking-tight">{item.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
