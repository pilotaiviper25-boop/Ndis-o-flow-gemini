import React, { useState, useEffect } from 'react';
import { RefreshCw, CheckCircle, AlertTriangle, Loader2, Plus } from 'lucide-react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { dbService } from '../services/db';

interface ReconciliationRecord {
  id: string;
  claimId: string;
  prodaStatus: string;
  systemStatus: string;
  amount: string;
  match: boolean;
}

export function Reconciliation() {
  const [records, setRecords] = useState<ReconciliationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [isReconciling, setIsReconciling] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newRecord, setNewRecord] = useState({ claimId: '', prodaStatus: 'Paid', systemStatus: 'Pending', amount: '', match: true });

  useEffect(() => {
    const unsubscribe = dbService.subscribeToCollection('reconciliation', (data) => {
      setRecords(data as ReconciliationRecord[]);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleReconcile = async () => {
    setIsReconciling(true);
    // Simulate reconciliation process
    setTimeout(() => {
      setIsReconciling(false);
    }, 2000);
  };

  const handleAddRecord = async () => {
    if (!newRecord.claimId || !newRecord.amount) return;
    await dbService.add('reconciliation', newRecord);
    setNewRecord({ claimId: '', prodaStatus: 'Paid', systemStatus: 'Pending', amount: '', match: true });
    setIsDialogOpen(false);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Reconciliation</h1>
        <div className="flex gap-2">
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger render={<Button variant="outline" />}>
              <Plus className="w-4 h-4 mr-2" /> Add Record
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Reconciliation Record</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <Input placeholder="Claim ID" value={newRecord.claimId} onChange={e => setNewRecord({...newRecord, claimId: e.target.value})} />
                <Input placeholder="Amount" value={newRecord.amount} onChange={e => setNewRecord({...newRecord, amount: e.target.value})} />
                <select 
                  className="w-full px-3 py-2 border rounded-md"
                  value={newRecord.prodaStatus} 
                  onChange={e => setNewRecord({...newRecord, prodaStatus: e.target.value})}
                >
                  <option value="Paid">Paid</option>
                  <option value="Pending">Pending</option>
                  <option value="Rejected">Rejected</option>
                </select>
                <select 
                  className="w-full px-3 py-2 border rounded-md"
                  value={newRecord.systemStatus} 
                  onChange={e => setNewRecord({...newRecord, systemStatus: e.target.value})}
                >
                  <option value="Paid">Paid</option>
                  <option value="Pending">Pending</option>
                  <option value="Rejected">Rejected</option>
                </select>
                <div className="flex items-center gap-2">
                  <input type="checkbox" id="match" checked={newRecord.match} onChange={e => setNewRecord({...newRecord, match: e.target.checked})} />
                  <label htmlFor="match">Match Status</label>
                </div>
                <Button onClick={handleAddRecord}>Save Record</Button>
              </div>
            </DialogContent>
          </Dialog>
          <Button onClick={handleReconcile} disabled={isReconciling}>
            {isReconciling ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <RefreshCw className="w-4 h-4 mr-2" />}
            Run Reconciliation
          </Button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <Card className="p-6 border-l-4 border-l-emerald-500">
          <p className="text-sm text-slate-500 font-medium">Matched Claims</p>
          <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-2">142</h3>
        </Card>
        <Card className="p-6 border-l-4 border-l-amber-500">
          <p className="text-sm text-slate-500 font-medium">Discrepancies</p>
          <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-2">5</h3>
        </Card>
        <Card className="p-6 border-l-4 border-l-blue-500">
          <p className="text-sm text-slate-500 font-medium">Last Run</p>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-2">Today, 09:00 AM</h3>
        </Card>
      </div>

      <Card className="p-6">
        <h2 className="text-xl font-bold mb-4">Recent Reconciliation Results</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                <th className="p-3 font-medium">Claim ID</th>
                <th className="p-3 font-medium">PRODA Status</th>
                <th className="p-3 font-medium">System Status</th>
                <th className="p-3 font-medium">Amount</th>
                <th className="p-3 font-medium">Match Status</th>
                <th className="p-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                    Loading records...
                  </td>
                </tr>
              ) : records.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500">
                    No reconciliation records found. Run a reconciliation to see results.
                  </td>
                </tr>
              ) : records.map((record) => (
                <tr key={record.id} className="border-b border-slate-100 dark:border-slate-800">
                  <td className="p-3 font-mono text-sm">{record.claimId}</td>
                  <td className="p-3">{record.prodaStatus}</td>
                  <td className="p-3">{record.systemStatus}</td>
                  <td className="p-3">{record.amount}</td>
                  <td className="p-3">
                    {record.match ? (
                      <span className="flex items-center text-emerald-600 text-sm font-medium"><CheckCircle className="w-4 h-4 mr-1" /> Matched</span>
                    ) : (
                      <span className="flex items-center text-amber-600 text-sm font-medium"><AlertTriangle className="w-4 h-4 mr-1" /> Discrepancy</span>
                    )}
                  </td>
                  <td className="p-3">
                    {!record.match && <Button variant="outline" size="sm">Investigate</Button>}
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
