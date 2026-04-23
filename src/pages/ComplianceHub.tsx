import React, { useState, useEffect } from 'react';
import { ShieldCheck, FileCheck, AlertCircle, Loader2 } from 'lucide-react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { dbService } from '../services/db';

export function ComplianceHub() {
  const [standards, setStandards] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = dbService.subscribeToCollection('compliance_standards', (data) => {
      setStandards(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);
  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Compliance Hub</h1>
        <Button variant="outline"><FileCheck className="w-4 h-4 mr-2" /> Generate Report</Button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 border-l-4 border-l-emerald-500">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-emerald-100 text-emerald-600 rounded-lg">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">Registration Status</p>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Active</h3>
            </div>
          </div>
        </Card>
        
        <Card className="p-6 border-l-4 border-l-amber-500">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-amber-100 text-amber-600 rounded-lg">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">Pending Audits</p>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">0 Required</h3>
            </div>
          </div>
        </Card>
        
        <Card className="p-6 border-l-4 border-l-blue-500">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
              <FileCheck className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">Policies Updated</p>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">--%</h3>
            </div>
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <h2 className="text-xl font-bold mb-4">Practice Standards Checklist</h2>
        <div className="space-y-4">
          {loading ? (
             <div className="flex justify-center p-4"><Loader2 className="w-6 h-6 animate-spin text-slate-400" /></div>
          ) : standards.length === 0 ? (
             <p className="text-sm text-slate-500 italic p-4 text-center">No compliance standards found. Add them to your operational database.</p>
          ) : standards.map(item => (
            <div key={item.id} className="flex justify-between items-center p-4 border border-slate-100 dark:border-slate-800 rounded-lg">
              <span className="font-medium">{item.name}</span>
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                item.status === 'Compliant' ? 'bg-emerald-100 text-emerald-700' :
                item.status === 'Review Needed' ? 'bg-amber-100 text-amber-700' :
                'bg-slate-100 text-slate-600'
              }`}>
                {item.status || 'Pending'}
              </span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
