import React, { useState, useEffect } from 'react';
import { ClipboardList, Search, Plus, Loader2 } from 'lucide-react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { dbService } from '../services/db';

interface Provider {
  id: string;
  name: string;
  registrationNumber: string;
  registrationGroups: string;
  status: 'Registered' | 'Pending' | 'Suspended';
}

export function ProviderRegister() {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newProvider, setNewProvider] = useState({ name: '', registrationNumber: '', registrationGroups: '', status: 'Registered' });
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const unsubscribe = dbService.subscribeToCollection('providers', (data) => {
      setProviders(data as Provider[]);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const filteredProviders = providers.filter(provider => 
    provider.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    provider.registrationNumber.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAdd = async () => {
    if (!newProvider.name || !newProvider.registrationNumber) return;
    await dbService.add('providers', newProvider);
    setNewProvider({ name: '', registrationNumber: '', registrationGroups: '', status: 'Registered' });
    setIsDialogOpen(false);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Provider Register</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger render={<Button />}>
            <Plus className="w-4 h-4 mr-2" /> Add Provider
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Provider</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <Input placeholder="Provider Name" value={newProvider.name} onChange={e => setNewProvider({...newProvider, name: e.target.value})} />
              <Input placeholder="Registration Number" value={newProvider.registrationNumber} onChange={e => setNewProvider({...newProvider, registrationNumber: e.target.value})} />
              <Input placeholder="Registration Groups" value={newProvider.registrationGroups} onChange={e => setNewProvider({...newProvider, registrationGroups: e.target.value})} />
              <select 
                className="w-full px-3 py-2 border rounded-md"
                value={newProvider.status} 
                onChange={e => setNewProvider({...newProvider, status: e.target.value as any})}
              >
                <option value="Registered">Registered</option>
                <option value="Pending">Pending</option>
                <option value="Suspended">Suspended</option>
              </select>
              <Button onClick={handleAdd}>Save Provider</Button>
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
              placeholder="Search providers..." 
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
                <th className="p-3 font-medium">Provider Name</th>
                <th className="p-3 font-medium">Registration Number</th>
                <th className="p-3 font-medium">Registration Groups</th>
                <th className="p-3 font-medium">Status</th>
                <th className="p-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-500">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                    Loading providers...
                  </td>
                </tr>
              ) : filteredProviders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-500">
                    No providers found.
                  </td>
                </tr>
              ) : filteredProviders.map((provider) => (
                <tr key={provider.id} className="border-b border-slate-100 dark:border-slate-800">
                  <td className="p-3 font-medium">{provider.name}</td>
                  <td className="p-3">{provider.registrationNumber}</td>
                  <td className="p-3">{provider.registrationGroups}</td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      provider.status === 'Registered' ? 'bg-emerald-100 text-emerald-700' :
                      provider.status === 'Suspended' ? 'bg-rose-100 text-rose-700' :
                      'bg-amber-100 text-amber-700'
                    }`}>
                      {provider.status}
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
