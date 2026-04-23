import React, { useState, useEffect } from 'react';
import { Users, Plus, Search, ShieldAlert, Loader2 } from 'lucide-react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { dbService } from '../services/db';

interface Staff {
  id: string;
  name: string;
  role: string;
  ndisScreening: string;
  firstAid: string;
  status: 'Active' | 'Inactive' | 'On Leave';
}

export function StaffManagement() {
  const [staffList, setStaffList] = useState<Staff[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newStaff, setNewStaff] = useState({ name: '', role: '', ndisScreening: '', firstAid: '', status: 'Active' });
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const unsubscribe = dbService.subscribeToCollection('staff', (data) => {
      setStaffList(data as Staff[]);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const filteredStaff = staffList.filter(staff => 
    staff.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    staff.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAdd = async () => {
    if (!newStaff.name || !newStaff.role) return;
    await dbService.add('staff', newStaff);
    setNewStaff({ name: '', role: '', ndisScreening: '', firstAid: '', status: 'Active' });
    setIsDialogOpen(false);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Staff & Credentials</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger render={<Button />}>
            <Plus className="w-4 h-4 mr-2" /> Add Staff Member
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Staff Member</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <Input placeholder="Name" value={newStaff.name} onChange={e => setNewStaff({...newStaff, name: e.target.value})} />
              <Input placeholder="Role (e.g., Support Worker)" value={newStaff.role} onChange={e => setNewStaff({...newStaff, role: e.target.value})} />
              <Input placeholder="NDIS Screening (e.g., Valid 2028)" value={newStaff.ndisScreening} onChange={e => setNewStaff({...newStaff, ndisScreening: e.target.value})} />
              <Input placeholder="First Aid (e.g., Valid 2025)" value={newStaff.firstAid} onChange={e => setNewStaff({...newStaff, firstAid: e.target.value})} />
              <select 
                className="w-full px-3 py-2 border rounded-md"
                value={newStaff.status} 
                onChange={e => setNewStaff({...newStaff, status: e.target.value as any})}
              >
                <option value="Active">Active</option>
                <option value="On Leave">On Leave</option>
                <option value="Inactive">Inactive</option>
              </select>
              <Button onClick={handleAdd}>Save Staff</Button>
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
              placeholder="Search staff..." 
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
                <th className="p-3 font-medium">Name</th>
                <th className="p-3 font-medium">Role</th>
                <th className="p-3 font-medium">NDIS Screening</th>
                <th className="p-3 font-medium">First Aid</th>
                <th className="p-3 font-medium">Status</th>
                <th className="p-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                    Loading staff...
                  </td>
                </tr>
              ) : filteredStaff.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500">
                    No staff members found.
                  </td>
                </tr>
              ) : filteredStaff.map((staff) => (
                <tr key={staff.id} className="border-b border-slate-100 dark:border-slate-800">
                  <td className="p-3 font-medium">{staff.name}</td>
                  <td className="p-3">{staff.role}</td>
                  <td className="p-3">
                    <span className={`flex items-center gap-1 ${staff.ndisScreening.includes('Expiring') ? 'text-amber-600' : 'text-emerald-600'}`}>
                      {staff.ndisScreening.includes('Expiring') && <ShieldAlert className="w-3 h-3" />}
                      {staff.ndisScreening}
                    </span>
                  </td>
                  <td className="p-3">
                    <span className={`flex items-center gap-1 ${staff.firstAid.includes('Expiring') ? 'text-amber-600' : 'text-emerald-600'}`}>
                      {staff.firstAid.includes('Expiring') && <ShieldAlert className="w-3 h-3" />}
                      {staff.firstAid}
                    </span>
                  </td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      staff.status === 'Active' ? 'bg-emerald-100 text-emerald-700' :
                      staff.status === 'On Leave' ? 'bg-amber-100 text-amber-700' :
                      'bg-slate-100 text-slate-700'
                    }`}>
                      {staff.status}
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
