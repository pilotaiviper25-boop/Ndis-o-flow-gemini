import React, { useState, useEffect } from 'react';
import { MessageSquareWarning, Plus, Search, Loader2 } from 'lucide-react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { dbService } from '../services/db';

interface Complaint {
  id: string;
  dateReceived: string;
  participant: string;
  category: string;
  status: 'Open' | 'In Progress' | 'Resolved' | 'Closed';
  resolutionTarget: string;
}

export function Complaints() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newComplaint, setNewComplaint] = useState({ dateReceived: '', participant: '', category: '', status: 'Open', resolutionTarget: '' });
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const unsubscribe = dbService.subscribeToCollection('complaints', (data) => {
      setComplaints(data as Complaint[]);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const filteredComplaints = complaints.filter(complaint => 
    complaint.participant.toLowerCase().includes(searchQuery.toLowerCase()) ||
    complaint.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleLog = async () => {
    if (!newComplaint.participant || !newComplaint.dateReceived) return;
    await dbService.add('complaints', newComplaint);
    setNewComplaint({ dateReceived: '', participant: '', category: '', status: 'Open', resolutionTarget: '' });
    setIsDialogOpen(false);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Complaints & Feedback</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger render={<Button />}>
            <Plus className="w-4 h-4 mr-2" /> Log Complaint
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Log Complaint</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <Input type="date" placeholder="Date Received" value={newComplaint.dateReceived} onChange={e => setNewComplaint({...newComplaint, dateReceived: e.target.value})} />
              <Input placeholder="Participant Name" value={newComplaint.participant} onChange={e => setNewComplaint({...newComplaint, participant: e.target.value})} />
              <Input placeholder="Category (e.g., General Feedback)" value={newComplaint.category} onChange={e => setNewComplaint({...newComplaint, category: e.target.value})} />
              <Input type="date" placeholder="Resolution Target" value={newComplaint.resolutionTarget} onChange={e => setNewComplaint({...newComplaint, resolutionTarget: e.target.value})} />
              <select 
                className="w-full px-3 py-2 border rounded-md"
                value={newComplaint.status} 
                onChange={e => setNewComplaint({...newComplaint, status: e.target.value as any})}
              >
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
                <option value="Closed">Closed</option>
              </select>
              <Button onClick={handleLog}>Submit Complaint</Button>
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
              placeholder="Search complaints..." 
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
                <th className="p-3 font-medium">Date Received</th>
                <th className="p-3 font-medium">Participant</th>
                <th className="p-3 font-medium">Category</th>
                <th className="p-3 font-medium">Status</th>
                <th className="p-3 font-medium">Resolution Target</th>
                <th className="p-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                    Loading complaints...
                  </td>
                </tr>
              ) : filteredComplaints.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500">
                    No complaints logged.
                  </td>
                </tr>
              ) : filteredComplaints.map((complaint) => (
                <tr key={complaint.id} className="border-b border-slate-100 dark:border-slate-800">
                  <td className="p-3">{complaint.dateReceived}</td>
                  <td className="p-3 font-medium">{complaint.participant}</td>
                  <td className="p-3">{complaint.category}</td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      complaint.status === 'Open' ? 'bg-blue-100 text-blue-700' :
                      complaint.status === 'In Progress' ? 'bg-amber-100 text-amber-700' :
                      'bg-emerald-100 text-emerald-700'
                    }`}>
                      {complaint.status}
                    </span>
                  </td>
                  <td className="p-3">{complaint.resolutionTarget}</td>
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
