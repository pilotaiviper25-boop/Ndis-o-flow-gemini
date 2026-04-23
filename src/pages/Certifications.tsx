import React, { useState, useEffect } from 'react';
import { FileCheck, Search, Plus, Loader2 } from 'lucide-react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { dbService } from '../services/db';

interface Certification {
  id: string;
  staffName: string;
  type: string;
  issueDate: string;
  expiryDate: string;
  status: 'Valid' | 'Expired' | 'Expiring Soon';
}

export function Certifications() {
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newCert, setNewCert] = useState({ staffName: '', type: '', issueDate: '', expiryDate: '', status: 'Valid' });
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const unsubscribe = dbService.subscribeToCollection('certifications', (data) => {
      setCertifications(data as Certification[]);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const filteredCertifications = certifications.filter(cert => 
    cert.staffName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    cert.type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAdd = async () => {
    if (!newCert.staffName || !newCert.type) return;
    await dbService.add('certifications', newCert);
    setNewCert({ staffName: '', type: '', issueDate: '', expiryDate: '', status: 'Valid' });
    setIsDialogOpen(false);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Certifications</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger render={<Button />}>
            <Plus className="w-4 h-4 mr-2" /> Add Certification
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Certification</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <Input placeholder="Staff Name" value={newCert.staffName} onChange={e => setNewCert({...newCert, staffName: e.target.value})} />
              <Input placeholder="Certification Type" value={newCert.type} onChange={e => setNewCert({...newCert, type: e.target.value})} />
              <Input type="date" placeholder="Issue Date" value={newCert.issueDate} onChange={e => setNewCert({...newCert, issueDate: e.target.value})} />
              <Input type="date" placeholder="Expiry Date" value={newCert.expiryDate} onChange={e => setNewCert({...newCert, expiryDate: e.target.value})} />
              <select 
                className="w-full px-3 py-2 border rounded-md"
                value={newCert.status} 
                onChange={e => setNewCert({...newCert, status: e.target.value as any})}
              >
                <option value="Valid">Valid</option>
                <option value="Expiring Soon">Expiring Soon</option>
                <option value="Expired">Expired</option>
              </select>
              <Button onClick={handleAdd}>Save Certification</Button>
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
              placeholder="Search certifications..." 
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
                <th className="p-3 font-medium">Staff Member</th>
                <th className="p-3 font-medium">Certification Type</th>
                <th className="p-3 font-medium">Issue Date</th>
                <th className="p-3 font-medium">Expiry Date</th>
                <th className="p-3 font-medium">Status</th>
                <th className="p-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                    Loading certifications...
                  </td>
                </tr>
              ) : filteredCertifications.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500">
                    No certifications found.
                  </td>
                </tr>
              ) : filteredCertifications.map((cert) => (
                <tr key={cert.id} className="border-b border-slate-100 dark:border-slate-800">
                  <td className="p-3 font-medium">{cert.staffName}</td>
                  <td className="p-3">{cert.type}</td>
                  <td className="p-3">{cert.issueDate}</td>
                  <td className="p-3">{cert.expiryDate}</td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      cert.status === 'Valid' ? 'bg-emerald-100 text-emerald-700' :
                      cert.status === 'Expired' ? 'bg-rose-100 text-rose-700' :
                      'bg-amber-100 text-amber-700'
                    }`}>
                      {cert.status}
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
