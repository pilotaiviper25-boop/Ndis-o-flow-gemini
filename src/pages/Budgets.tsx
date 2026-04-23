import React, { useState, useEffect } from 'react';
import { DollarSign, Plus, Search, Loader2 } from 'lucide-react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { dbService } from '../services/db';

interface Budget {
  id: string;
  participant: string;
  totalBudget: string;
  spent: string;
  remaining: string;
  status: 'On Track' | 'Over Budget' | 'Under Budget';
}

export function Budgets() {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newBudget, setNewBudget] = useState({ participant: '', totalBudget: '', spent: '', remaining: '', status: 'On Track' });
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const unsubscribe = dbService.subscribeToCollection('budgets', (data) => {
      setBudgets(data as Budget[]);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const filteredBudgets = budgets.filter(budget => 
    budget.participant.toLowerCase().includes(searchQuery.toLowerCase()) ||
    budget.status.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAdd = async () => {
    if (!newBudget.participant || !newBudget.totalBudget) return;
    await dbService.add('budgets', newBudget);
    setNewBudget({ participant: '', totalBudget: '', spent: '', remaining: '', status: 'On Track' });
    setIsDialogOpen(false);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Budgets</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger render={<Button />}>
            <Plus className="w-4 h-4 mr-2" /> Add Budget
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Budget</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <Input placeholder="Participant Name" value={newBudget.participant} onChange={e => setNewBudget({...newBudget, participant: e.target.value})} />
              <Input placeholder="Total Budget" value={newBudget.totalBudget} onChange={e => setNewBudget({...newBudget, totalBudget: e.target.value})} />
              <Input placeholder="Spent" value={newBudget.spent} onChange={e => setNewBudget({...newBudget, spent: e.target.value})} />
              <Input placeholder="Remaining" value={newBudget.remaining} onChange={e => setNewBudget({...newBudget, remaining: e.target.value})} />
              <select 
                className="w-full px-3 py-2 border rounded-md"
                value={newBudget.status} 
                onChange={e => setNewBudget({...newBudget, status: e.target.value as any})}
              >
                <option value="On Track">On Track</option>
                <option value="Over Budget">Over Budget</option>
                <option value="Under Budget">Under Budget</option>
              </select>
              <Button onClick={handleAdd}>Save Budget</Button>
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
              placeholder="Search budgets..." 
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
                <th className="p-3 font-medium">Total Budget</th>
                <th className="p-3 font-medium">Spent</th>
                <th className="p-3 font-medium">Remaining</th>
                <th className="p-3 font-medium">Status</th>
                <th className="p-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                    Loading budgets...
                  </td>
                </tr>
              ) : filteredBudgets.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500">
                    No budgets found.
                  </td>
                </tr>
              ) : filteredBudgets.map((budget) => (
                <tr key={budget.id} className="border-b border-slate-100 dark:border-slate-800">
                  <td className="p-3 font-medium">{budget.participant}</td>
                  <td className="p-3">{budget.totalBudget}</td>
                  <td className="p-3">{budget.spent}</td>
                  <td className="p-3">{budget.remaining}</td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      budget.status === 'On Track' ? 'bg-emerald-100 text-emerald-700' :
                      budget.status === 'Over Budget' ? 'bg-rose-100 text-rose-700' :
                      'bg-blue-100 text-blue-700'
                    }`}>
                      {budget.status}
                    </span>
                  </td>
                  <td className="p-3"><Button variant="outline" size="sm">Manage</Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
