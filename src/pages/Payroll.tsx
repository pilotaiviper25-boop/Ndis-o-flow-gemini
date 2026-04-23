import React, { useState, useEffect } from 'react';
import { DollarSign, Plus, Search, Loader2 } from 'lucide-react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { dbService } from '../services/db';

interface PayrollRecord {
  id: string;
  staffName: string;
  period: string;
  hours: number;
  amount: string;
  status: 'Paid' | 'Pending' | 'Processing';
}

export function Payroll() {
  const [records, setRecords] = useState<PayrollRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newRecord, setNewRecord] = useState({ staffName: '', period: '', hours: 0, amount: '', status: 'Pending' });
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const unsubscribe = dbService.subscribeToCollection('payroll', (data) => {
      setRecords(data as PayrollRecord[]);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const filteredRecords = records.filter(record => 
    record.staffName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    record.period.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAdd = async () => {
    if (!newRecord.staffName || !newRecord.period) return;
    await dbService.add('payroll', newRecord);
    setNewRecord({ staffName: '', period: '', hours: 0, amount: '', status: 'Pending' });
    setIsDialogOpen(false);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Payroll</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger render={<Button />}>
            <Plus className="w-4 h-4 mr-2" /> Add Record
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Payroll Record</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <Input placeholder="Staff Name" value={newRecord.staffName} onChange={e => setNewRecord({...newRecord, staffName: e.target.value})} />
              <Input placeholder="Period (e.g., Oct 1 - Oct 15, 2025)" value={newRecord.period} onChange={e => setNewRecord({...newRecord, period: e.target.value})} />
              <Input type="number" placeholder="Hours" value={newRecord.hours || ''} onChange={e => setNewRecord({...newRecord, hours: Number(e.target.value)})} />
              <Input placeholder="Amount" value={newRecord.amount} onChange={e => setNewRecord({...newRecord, amount: e.target.value})} />
              <select 
                className="w-full px-3 py-2 border rounded-md"
                value={newRecord.status} 
                onChange={e => setNewRecord({...newRecord, status: e.target.value as any})}
              >
                <option value="Pending">Pending</option>
                <option value="Processing">Processing</option>
                <option value="Paid">Paid</option>
              </select>
              <Button onClick={handleAdd}>Save Record</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
      
      <Card className="p-6">
        <div className="flex gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search payroll records..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-900 focus:bg-white transition-colors"
            />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                <th className="p-3 font-medium">Staff Name</th>
                <th className="p-3 font-medium">Period</th>
                <th className="p-3 font-medium">Hours</th>
                <th className="p-3 font-medium">Amount</th>
                <th className="p-3 font-medium">Status</th>
                <th className="p-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                    Loading payroll...
                  </td>
                </tr>
              ) : filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500">
                    No payroll records found.
                  </td>
                </tr>
              ) : filteredRecords.map((record) => (
                <tr key={record.id} className="border-b border-slate-100 dark:border-slate-800">
                  <td className="p-3 font-medium">{record.staffName}</td>
                  <td className="p-3">{record.period}</td>
                  <td className="p-3">{record.hours}</td>
                  <td className="p-3">{record.amount}</td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      record.status === 'Paid' ? 'bg-emerald-100 text-emerald-700' :
                      record.status === 'Processing' ? 'bg-blue-100 text-blue-700' :
                      'bg-amber-100 text-amber-700'
                    }`}>
                      {record.status}
                    </span>
                  </td>
                  <td className="p-3"><Button variant="outline" size="sm">View</Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
