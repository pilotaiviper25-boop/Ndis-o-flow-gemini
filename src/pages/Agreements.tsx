import React, { useState, useEffect } from 'react';
import { FileText, Plus, Search, Loader2 } from 'lucide-react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { dbService } from '../services/db';

interface Agreement {
  id: string;
  participant: string;
  startDate: string;
  endDate: string;
  status: 'Active' | 'Draft' | 'Expired';
  value: string;
}

export function Agreements() {
  const [agreements, setAgreements] = useState<Agreement[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newAgreement, setNewAgreement] = useState({ participant: '', startDate: '', endDate: '', status: 'Draft', value: '' });
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const unsubscribe = dbService.subscribeToCollection('agreements', (data) => {
      setAgreements(data as Agreement[]);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const filteredAgreements = agreements.filter(agreement => 
    agreement.participant.toLowerCase().includes(searchQuery.toLowerCase()) ||
    agreement.status.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleNew = async () => {
    if (!newAgreement.participant || !newAgreement.startDate) return;
    await dbService.add('agreements', newAgreement);
    setNewAgreement({ participant: '', startDate: '', endDate: '', status: 'Draft', value: '' });
    setIsDialogOpen(false);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Service Agreements & Bookings</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger render={<Button />}>
            <Plus className="w-4 h-4 mr-2" /> New Agreement
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>New Service Agreement</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <Input placeholder="Participant Name" value={newAgreement.participant} onChange={e => setNewAgreement({...newAgreement, participant: e.target.value})} />
              <Input type="date" placeholder="Start Date" value={newAgreement.startDate} onChange={e => setNewAgreement({...newAgreement, startDate: e.target.value})} />
              <Input type="date" placeholder="End Date" value={newAgreement.endDate} onChange={e => setNewAgreement({...newAgreement, endDate: e.target.value})} />
              <Input placeholder="Value" value={newAgreement.value} onChange={e => setNewAgreement({...newAgreement, value: e.target.value})} />
              <select 
                className="w-full px-3 py-2 border rounded-md"
                value={newAgreement.status} 
                onChange={e => setNewAgreement({...newAgreement, status: e.target.value as any})}
              >
                <option value="Draft">Draft</option>
                <option value="Active">Active</option>
                <option value="Expired">Expired</option>
              </select>
              <Button onClick={handleNew}>Save Agreement</Button>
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
              placeholder="Search agreements..." 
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
                <th className="p-3 font-medium">Participant</th>
                <th className="p-3 font-medium">Start Date</th>
                <th className="p-3 font-medium">End Date</th>
                <th className="p-3 font-medium">Status</th>
                <th className="p-3 font-medium">Value</th>
                <th className="p-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                    Loading agreements...
                  </td>
                </tr>
              ) : filteredAgreements.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500">
                    No agreements found.
                  </td>
                </tr>
              ) : filteredAgreements.map((agreement) => (
                <tr key={agreement.id} className="border-b border-slate-100 dark:border-slate-800">
                  <td className="p-3 font-medium">{agreement.participant}</td>
                  <td className="p-3">{agreement.startDate}</td>
                  <td className="p-3">{agreement.endDate}</td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      agreement.status === 'Active' ? 'bg-emerald-100 text-emerald-700' :
                      agreement.status === 'Draft' ? 'bg-slate-100 text-slate-700' :
                      'bg-rose-100 text-rose-700'
                    }`}>
                      {agreement.status}
                    </span>
                  </td>
                  <td className="p-3">{agreement.value}</td>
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
