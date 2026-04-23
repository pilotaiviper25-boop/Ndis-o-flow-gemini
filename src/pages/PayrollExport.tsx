import React, { useState } from 'react';
import { Download, FileText, Settings, Loader2 } from 'lucide-react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';

export function PayrollExport() {
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = () => {
    setIsExporting(true);
    setTimeout(() => {
      setIsExporting(false);
      alert('Payroll exported successfully!');
    }, 2000);
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Payroll Export</h1>
      </div>
      
      <Card className="p-8 text-center space-y-6">
        <div className="inline-flex items-center justify-center p-4 bg-indigo-100 text-indigo-600 rounded-full mb-4">
          <FileText className="w-12 h-12" />
        </div>
        <h2 className="text-2xl font-bold">Export to Accounting Software</h2>
        <p className="text-slate-500 max-w-md mx-auto">
          Generate compatible CSV files for Xero, MYOB, or QuickBooks. This will include all approved timesheets for the selected period.
        </p>
        
        <div className="flex flex-col sm:flex-row justify-center gap-4 pt-4">
          <select className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
            <option>Current Pay Period</option>
            <option>Previous Pay Period</option>
            <option>Custom Date Range</option>
          </select>
          <select className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
            <option>Xero Format</option>
            <option>MYOB Format</option>
            <option>QuickBooks Format</option>
            <option>Standard CSV</option>
          </select>
        </div>

        <div className="pt-6">
          <Button onClick={handleExport} disabled={isExporting} className="w-full sm:w-auto px-8">
            {isExporting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Download className="w-4 h-4 mr-2" />}
            {isExporting ? 'Generating Export...' : 'Download Export File'}
          </Button>
        </div>
      </Card>
    </div>
  );
}
