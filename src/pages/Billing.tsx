import React, { useState, useEffect } from 'react';
import { DollarSign, Download, Filter, Loader2 } from 'lucide-react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { dbService } from '../services/db';

interface Claim {
  id: string;
  claimId: string;
  participant: string;
  supportItem: string;
  amount: string;
  type: string;
  status: 'Pending' | 'Paid' | 'Rejected';
}

export function Billing() {
  const [claims, setClaims] = useState<Claim[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = dbService.subscribeToCollection('claims', (data) => {
      setClaims(data as Claim[]);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Billing & Payments</h1>
        <div className="flex gap-2">
          <Button variant="outline"><Filter className="w-4 h-4 mr-2" /> Filter</Button>
          <Button><Download className="w-4 h-4 mr-2" /> Export PRODA</Button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 border-l-4 border-l-blue-500">
          <p className="text-sm text-slate-500 font-medium">Pending Claims</p>
          <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            ${claims.filter(c => c.status === 'Pending').reduce((acc, c) => acc + parseFloat(c.amount.replace(/[^0-9.-]+/g,"")), 0).toFixed(2)}
          </h3>
        </Card>
        <Card className="p-6 border-l-4 border-l-emerald-500">
          <p className="text-sm text-slate-500 font-medium">Paid (This Month)</p>
          <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            ${claims.filter(c => c.status === 'Paid').reduce((acc, c) => acc + parseFloat(c.amount.replace(/[^0-9.-]+/g,"")), 0).toFixed(2)}
          </h3>
        </Card>
        <Card className="p-6 border-l-4 border-l-rose-500">
          <p className="text-sm text-slate-500 font-medium">Exceptions / Rejected</p>
          <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            ${claims.filter(c => c.status === 'Rejected').reduce((acc, c) => acc + parseFloat(c.amount.replace(/[^0-9.-]+/g,"")), 0).toFixed(2)}
          </h3>
        </Card>
      </div>

      <Card className="p-6">
        <h2 className="text-xl font-bold mb-4">Recent Claims</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                <th className="p-3 font-medium">Claim ID</th>
                <th className="p-3 font-medium">Participant</th>
                <th className="p-3 font-medium">Support Item</th>
                <th className="p-3 font-medium">Amount</th>
                <th className="p-3 font-medium">Type</th>
                <th className="p-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                    Loading claims...
                  </td>
                </tr>
              ) : claims.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500">
                    No claims found.
                  </td>
                </tr>
              ) : claims.map((claim) => (
                <tr key={claim.id} className="border-b border-slate-100 dark:border-slate-800">
                  <td className="p-3 font-mono text-sm">{claim.claimId}</td>
                  <td className="p-3 font-medium">{claim.participant}</td>
                  <td className="p-3">{claim.supportItem}</td>
                  <td className="p-3">{claim.amount}</td>
                  <td className="p-3">{claim.type}</td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      claim.status === 'Paid' ? 'bg-emerald-100 text-emerald-700' :
                      claim.status === 'Rejected' ? 'bg-rose-100 text-rose-700' :
                      'bg-blue-100 text-blue-700'
                    }`}>
                      {claim.status}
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
