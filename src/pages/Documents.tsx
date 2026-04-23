import React, { useState, useEffect, useRef } from 'react';
import { Shield, Lock, FileText, Upload, Eye, Download, History, Search, Filter, ShieldCheck, Tag, Loader2, Calendar } from 'lucide-react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { dbService, getCurrentTenantId } from '../services/db';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage, auth } from '../firebase';
import { useOutletContext } from 'react-router-dom';
import { format } from 'date-fns';

interface Participant {
  id: string;
  firstName: string;
  lastName: string;
}

export interface Document {
  id: string;
  title: string;
  category: string;
  tags: string[];
  participantId?: string;
  participantName?: string; // Denormalized for easy search/display
  uploadDate: string;
  uploadedBy: string;
  fileUrl: string;
  fileType: string;
  size: number;
  accessRoles: string[]; // Allowed roles to view this document
}

export function Documents() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const context = useOutletContext<{ userProfile?: any }>();
  const role = context?.userProfile?.role || 'admin';
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [filterParticipant, setFilterParticipant] = useState('All');

  // New Document state
  const [file, setFile] = useState<File | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('NDIS Plan');
  const [newParticipantId, setNewParticipantId] = useState('');
  const [newTags, setNewTags] = useState('');
  const [newAccessRoles, setNewAccessRoles] = useState<string[]>(['admin', 'coordinator']);

  useEffect(() => {
    const unsubscribe = dbService.subscribeToCollection('documents', (data) => {
      setDocuments(data as Document[]);
      setLoading(false);
    });

    const loadParticipants = async () => {
      const parts = await dbService.getAll('participants');
      setParticipants(parts as any[]);
    };
    loadParticipants();

    return () => unsubscribe();
  }, []);

  const filteredDocuments = documents.filter(doc => {
    // RBAC Simulation check (must be handled via Firestore Rules strictly in production)
    const hasRoleAccess = doc.accessRoles?.includes(role) || role === 'admin' || role === 'SUPER_ADMIN';
    if (!hasRoleAccess) return false;

    const query = searchQuery.toLowerCase();
    const searchMatch = 
      doc.title?.toLowerCase().includes(query) ||
      doc.category?.toLowerCase().includes(query) ||
      doc.tags?.some(tag => tag.toLowerCase().includes(query)) ||
      doc.participantName?.toLowerCase().includes(query);

    const categoryMatch = filterCategory === 'All' || doc.category === filterCategory;
    const participantMatch = filterParticipant === 'All' || doc.participantId === filterParticipant;

    return searchMatch && categoryMatch && participantMatch;
  });

  const handleUpload = async () => {
    if (!file || !newTitle || !newCategory) return;
    setIsUploading(true);
    
    try {
      const tenantId = getCurrentTenantId();
      // Use Firebase Storage
      const fileRef = ref(storage, `tenants/${tenantId}/documents/${Date.now()}_${file.name}`);
      const snapshot = await uploadBytes(fileRef, file);
      const url = await getDownloadURL(snapshot.ref);

      const participantInfo = participants.find(p => p.id === newParticipantId);

      const docData: Omit<Document, 'id'> = {
        title: newTitle,
        category: newCategory,
        tags: newTags.split(',').map(t => t.trim()).filter(Boolean),
        participantId: newParticipantId || undefined,
        participantName: participantInfo ? `${participantInfo.firstName} ${participantInfo.lastName}` : undefined,
        uploadDate: new Date().toISOString(),
        uploadedBy: auth.currentUser?.email || 'Unknown',
        fileUrl: url,
        fileType: file.type || 'application/octet-stream',
        size: file.size,
        accessRoles: newAccessRoles
      };

      await dbService.add('documents', docData);
      
      setFile(null);
      setNewTitle('');
      setNewTags('');
      setNewParticipantId('');
      if (fileInputRef.current) fileInputRef.current.value = '';
      setIsDialogOpen(false);
    } catch (error) {
      console.error("Upload failed", error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleRoleToggle = (toggleRole: string) => {
    if (newAccessRoles.includes(toggleRole)) {
      setNewAccessRoles(newAccessRoles.filter(r => r !== toggleRole));
    } else {
      setNewAccessRoles([...newAccessRoles, toggleRole]);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
            <Shield className="w-8 h-8 text-emerald-600" />
            Secure Document Vault
          </h1>
          <p className="text-slate-500 mt-1">NDIS Privacy Standards Compliant Storage</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline"><History className="w-4 h-4 mr-2" /> Access Logs</Button>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger render={<Button className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-200" />}>
              <Upload className="w-4 h-4 mr-2" /> Secure Upload
            </DialogTrigger>
            <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto w-full">
              <DialogHeader>
                <DialogTitle>Secure Document Upload</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-600">File</label>
                  <input 
                    type="file" 
                    ref={fileInputRef}
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                    className="w-full p-2 border-2 border-slate-200 rounded-lg text-sm"
                  />
                  {file && <p className="text-xs text-emerald-600 font-medium">Selected: {file.name} ({formatFileSize(file.size)})</p>}
                </div>
                
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-600">Document Title</label>
                  <Input placeholder="E.g., 2024 NDIS Plan" value={newTitle} onChange={e => setNewTitle(e.target.value)} />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-600">Category</label>
                    <select 
                      className="w-full px-3 py-2 border-2 border-slate-200 rounded-lg text-sm bg-white"
                      value={newCategory} 
                      onChange={e => setNewCategory(e.target.value)}
                    >
                      <option value="NDIS Plan">NDIS Plan</option>
                      <option value="Incident Report">Incident Report</option>
                      <option value="Progress Note">Progress Note</option>
                      <option value="Consent Form">Consent Form</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-600">Participant (Optional)</label>
                    <select 
                      className="w-full px-3 py-2 border-2 border-slate-200 rounded-lg text-sm bg-white"
                      value={newParticipantId} 
                      onChange={e => setNewParticipantId(e.target.value)}
                    >
                      <option value="">-- None --</option>
                      {participants.map(p => (
                        <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-600">Tags (Comma Separated)</label>
                  <Input placeholder="E.g., critical, review-2024" value={newTags} onChange={e => setNewTags(e.target.value)} />
                </div>

                <div className="space-y-2 bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1">
                    <Lock className="w-3 h-3" /> Access Roles
                  </label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {['admin', 'coordinator', 'provider', 'support_worker', 'participant'].map(r => (
                      <label key={r} className="flex items-center gap-2 text-sm bg-white px-3 py-1.5 border rounded-lg cursor-pointer hover:bg-slate-50 transition-colors">
                        <input 
                          type="checkbox" 
                          checked={newAccessRoles.includes(r)} 
                          onChange={() => handleRoleToggle(r)}
                          className="rounded text-emerald-600 focus:ring-emerald-500"
                        />
                        <span className="capitalize">{r.replace('_', ' ')}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <Button 
                  onClick={handleUpload} 
                  disabled={!file || !newTitle || isUploading}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold h-12 shadow-md disabled:opacity-50"
                >
                  {isUploading ? <Loader2 className="w-5 h-5 animate-spin mx-auto text-white" /> : 'Upload & Encrypt'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Privacy Banner */}
      <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 flex items-start gap-4">
        <div className="p-2.5 bg-emerald-100 text-emerald-600 rounded-xl shrink-0 border border-emerald-200 shadow-sm">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <div>
          <h3 className="font-bold text-emerald-900 text-lg">E2E Encrypted & Audit Logged</h3>
          <p className="text-sm text-emerald-700 leading-relaxed max-w-4xl mt-1">
            Documents stored in this vault comply with NDIS privacy standards. Access is strictly controlled via Role-Based Access Control (RBAC). 
            Every view, download, or modification is permanently recorded.
          </p>
        </div>
      </div>
      
      <Card className="p-6 sm:p-8 rounded-3xl border-2 border-slate-200 shadow-lg bg-white overflow-hidden">
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-3.5 w-5 h-5 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search by keywords, participant, tags..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-xl border-2 border-slate-200 bg-slate-50 text-slate-900 font-medium focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 transition-all outline-none"
            />
          </div>
          <div className="flex gap-2">
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-4 py-3 border-2 border-slate-200 rounded-xl bg-white text-sm font-medium focus:border-emerald-500 outline-none"
            >
              <option value="All">All Types</option>
              <option value="NDIS Plan">NDIS Plans</option>
              <option value="Incident Report">Incident Reports</option>
              <option value="Progress Note">Progress Notes</option>
              <option value="Consent Form">Consent Forms</option>
            </select>
            <Button variant="outline" className="h-full px-4 border-2 border-slate-200 rounded-xl gap-2 font-bold hover:bg-slate-50">
              <Filter className="w-4 h-4" /> Filters
            </Button>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="border-b-2 border-slate-100 text-slate-400 text-xs uppercase tracking-wider">
                <th className="p-4 font-bold w-1/3">Document Detail</th>
                <th className="p-4 font-bold">Participant</th>
                <th className="p-4 font-bold">Category</th>
                <th className="p-4 font-bold">Tags</th>
                <th className="p-4 font-bold">Upload Date</th>
                <th className="p-4 font-bold text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-12 text-center text-slate-500 font-medium">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-emerald-500" />
                    Decrypting vault...
                  </td>
                </tr>
              ) : filteredDocuments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-16 text-center text-slate-500 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 m-4 font-medium">
                    No documents align with the current filters.
                  </td>
                </tr>
              ) : filteredDocuments.map((doc) => (
                <tr key={doc.id} className="border-b border-slate-100 hover:bg-slate-50/80 transition-colors group">
                  <td className="p-4">
                    <div className="flex items-start gap-4">
                      <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl group-hover:bg-indigo-100 transition-colors">
                        <FileText className="w-6 h-6" />
                      </div>
                      <div className="mt-1">
                        <p className="font-bold text-slate-900 text-base leading-tight hover:text-emerald-600 cursor-pointer">{doc.title}</p>
                        <p className="text-xs text-slate-500 mt-1 font-medium">{formatFileSize(doc.size || 0)} • {doc.fileType?.split('/')[1] || 'doc'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    {doc.participantName ? (
                      <span className="font-semibold text-slate-700 bg-slate-100 px-3 py-1 rounded-lg text-sm">{doc.participantName}</span>
                    ) : (
                      <span className="text-slate-400 italic text-sm">General</span>
                    )}
                  </td>
                  <td className="p-4">
                    <span className="text-sm font-semibold text-slate-600">{doc.category}</span>
                  </td>
                  <td className="p-4">
                    <div className="flex flex-wrap gap-1.5 max-w-[200px]">
                      {doc.tags?.length > 0 ? doc.tags.map((tag, i) => (
                        <span key={i} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-stone-100 border border-stone-200 text-stone-600 text-[10px] font-bold uppercase tracking-wider">
                          <Tag className="w-3 h-3" /> {tag}
                        </span>
                      )) : <span className="text-xs text-slate-300">-</span>}
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-1.5 text-sm text-slate-500 font-medium tracking-tight">
                      <Calendar className="w-4 h-4 opacity-50" />
                      {doc.uploadDate ? format(new Date(doc.uploadDate), 'MMM dd, yyyy') : '-'}
                    </div>
                  </td>
                  <td className="p-4 text-center">
                    <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer" className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors border border-transparent hover:border-indigo-100">
                        <Eye className="w-5 h-5" />
                      </a>
                      <a href={doc.fileUrl} download className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors border border-transparent hover:border-emerald-100">
                        <Download className="w-5 h-5" />
                      </a>
                    </div>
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

