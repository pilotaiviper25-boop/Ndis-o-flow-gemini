import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { interpretNDISPlan } from '../services/planInterpreterService';
import { documentService, DocumentVersion } from '../services/documentService';
import { DocumentHistory } from '../components/participants/DocumentHistory';
import { PlanDetails } from '../components/participants/PlanDetails';
import { ManualPlanInput } from '../components/participants/ManualPlanInput';
import { GoalManager } from '../components/participants/GoalManager';
import { PlanInterpreter } from '../components/ndis/PlanInterpreter';
import { AIReportGenerator } from '../components/participants/AIReportGenerator';
import { 
  FileText, ArrowLeft, Sparkles, User, Target, Phone, 
  HeartPulse, ExternalLink, Activity, Clock, ShieldAlert,
  Edit2, Save, Loader2, Info, Lock, LineChart
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { dbService } from '../services/db';
import { auth } from '../firebase';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

// Tab types
type TabType = 'profile' | 'plan' | 'goals' | 'notes' | 'reports';

export function ParticipantDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<TabType>('profile');
  const [participant, setParticipant] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Profile Specific State
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileData, setProfileData] = useState<any>({});
  const [isSaving, setIsSaving] = useState(false);
  
  // Basic RBAC - Let's assume anyone who isn't explicitly an anonymous read-only viewer can edit for now,
  // or we hook into custom claims. We'll simply ensure they are fully authenticated.
  const hasEditPermission = !!auth.currentUser;

  // Plan State
  const [parsedData, setParsedData] = useState<any>(null);
  const [isPlanParsing, setIsPlanParsing] = useState(false);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [planSummary, setPlanSummary] = useState<string | null>(null);
  const [versions, setVersions] = useState<DocumentVersion[]>([]);

  // Notes State
  const [notes, setNotes] = useState<any[]>([]);

  useEffect(() => {
    if (id) {
      loadParticipant(id);
      loadNotes(id);
    }
  }, [id]);

  const loadParticipant = async (participantId: string) => {
    setLoading(true);
    try {
      const data = await dbService.get('participants', participantId);
      if (data) {
        setParticipant(data);
        setProfileData(data);
      }
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  const loadNotes = async (participantId: string) => {
    // In a real app we'd query: where('participantId', '==', participantId)
    // For now we'll fetch all notes and assume they belong or show empty.
    const unsubscribe = dbService.subscribeToCollection('notes', (allNotes) => {
      // simulate filtering if we had a participantId linking
      // setNotes(allNotes.filter(n => n.participantId === participantId));
      
      // Let's just show a few recent notes as mock progress
      setNotes(allNotes.slice(0, 5)); 
    });
    return () => unsubscribe();
  };

  const handleProfileSave = async () => {
    if (!id) return;
    setIsSaving(true);
    try {
      await dbService.update('participants', id, profileData);
      setParticipant(profileData);
      setIsEditingProfile(false);
    } catch (e) {
      console.error(e);
    }
    setIsSaving(false);
  };

  const handlePlanUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsPlanParsing(true);
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = (reader.result as string).split(',')[1];
        const planData = await interpretNDISPlan(base64String, file.type);
        if (planData.error) {
          alert(planData.error);
        } else if (planData) {
          setParsedData((prev: any) => ({ ...prev, ...planData }));
        }
        
        const newVersion = await documentService.uploadVersion(id || 'unknown', file, file.name);
        setVersions(prev => [...prev, newVersion]);
        
        setIsPlanParsing(false);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error('Plan interpretation failed:', error);
      alert('An unexpected error occurred while interpreting the document.');
      setIsPlanParsing(false);
    }
  };

  const handleRevert = async (versionId: string) => {
    await documentService.revertToVersion(versionId);
  };

  const handleUpdateBudget = (itemName: string, newBudget: number) => {
    setParsedData((prev: any) => ({
      ...prev,
      supportItems: prev.supportItems.map((item: any) => 
        item.name === itemName ? { ...item, budget: newBudget } : item
      )
    }));
  };

  const handleSummarizePlan = async () => {
    if (!parsedData) return;
    setIsSummarizing(true);
    try {
      const prompt = `Summarize the following NDIS plan details concisely: ${JSON.stringify(parsedData)}. Focus on budget, key support items, and dates.`;
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });
      setPlanSummary(response.text || 'No summary available.');
    } catch (error) {
      console.error('Plan summarization failed:', error);
      alert('Failed to generate summary.');
    } finally {
      setIsSummarizing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500 mb-4" />
        <p className="text-slate-500 font-medium">Loading Participant Data...</p>
      </div>
    );
  }

  if (!participant) {
    return (
      <div className="p-8 max-w-4xl mx-auto flex flex-col items-center justify-center min-h-[50vh]">
        <ShieldAlert className="w-12 h-12 text-rose-500 mb-4" />
        <h2 className="text-2xl font-bold text-slate-800">Participant Not Found</h2>
        <p className="text-slate-500 mb-6">The requested participant record does not exist or you lack permission.</p>
        <button onClick={() => navigate('/participants')} className="text-indigo-600 hover:underline">
          Return to Directory
        </button>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-8 max-w-6xl mx-auto space-y-6 bg-slate-50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/participants')}
            className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-500"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              {participant.fullName || participant.name || 'Participant Profile'}
            </h1>
            <div className="flex items-center gap-3 mt-1">
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                participant.status === 'Active' ? 'bg-emerald-100 text-emerald-700' :
                participant.status === 'On Hold' ? 'bg-amber-100 text-amber-700' :
                'bg-slate-200 text-slate-700'
              }`}>
                {participant.status || 'Unknown'}
              </span>
              {participant.planNumber && (
                <span className="text-slate-500 text-sm font-medium">NDIS: {participant.planNumber}</span>
              )}
            </div>
          </div>
        </div>

        <div className="flex bg-white p-1 rounded-xl border border-slate-200 shadow-sm w-full md:w-auto overflow-x-auto">
          {(['profile', 'plan', 'goals', 'notes', 'reports'] as TabType[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 md:flex-none capitalize px-5 py-2.5 rounded-lg font-bold text-sm transition-all whitespace-nowrap ${
                activeTab === tab 
                  ? 'bg-slate-900 text-white shadow-md' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              {tab === 'profile' && <User className="w-4 h-4 inline-block mr-2" />}
              {tab === 'plan' && <FileText className="w-4 h-4 inline-block mr-2" />}
              {tab === 'goals' && <Target className="w-4 h-4 inline-block mr-2" />}
              {tab === 'notes' && <Clock className="w-4 h-4 inline-block mr-2" />}
              {tab === 'reports' && <LineChart className="w-4 h-4 inline-block mr-2" />}
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Tabs Content */}
      <div className="mt-6">
        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              {/* Core Information */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                    <User className="w-5 h-5 text-indigo-500" /> Personal Information
                  </h2>
                  {hasEditPermission ? (
                    <button 
                      onClick={() => {
                        if (isEditingProfile) handleProfileSave();
                        else setIsEditingProfile(true);
                      }}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold text-sm transition-colors ${
                        isEditingProfile ? 'bg-emerald-600 text-white hover:bg-emerald-700' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : isEditingProfile ? <><Save className="w-4 h-4" /> Save</> : <><Edit2 className="w-4 h-4" /> Edit</>}
                    </button>
                  ) : (
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 rounded-lg text-slate-500 text-sm font-medium">
                      <Lock className="w-4 h-4" /> Read Only
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {['fullName', 'email', 'phone', 'planNumber', 'fundingType'].map((field) => (
                    <div key={field} className="space-y-1">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                        {field.replace(/([A-Z])/g, ' $1').trim()}
                      </label>
                      {isEditingProfile ? (
                        <input 
                          type="text"
                          value={profileData[field] || ''}
                          onChange={(e) => setProfileData({...profileData, [field]: e.target.value})}
                          className="w-full p-2 border-2 border-indigo-100 rounded-lg focus:border-indigo-500 outline-none"
                        />
                      ) : (
                        <p className="font-semibold text-slate-900">{profileData[field] || '-'}</p>
                      )}
                    </div>
                  ))}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Dates</label>
                    {isEditingProfile ? (
                      <div className="flex gap-2">
                         <input type="date" value={profileData.planStartDate || ''} onChange={(e) => setProfileData({...profileData, planStartDate: e.target.value})} className="p-2 border-2 border-indigo-100 rounded-lg w-full" />
                         <input type="date" value={profileData.planEndDate || ''} onChange={(e) => setProfileData({...profileData, planEndDate: e.target.value})} className="p-2 border-2 border-indigo-100 rounded-lg w-full" />
                      </div>
                    ) : (
                      <p className="font-semibold text-slate-900">
                        {profileData.planStartDate ? `${profileData.planStartDate} to ${profileData.planEndDate}` : '-'}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Support Needs */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm">
                <div className="flex items-center gap-2 mb-6">
                  <Activity className="w-5 h-5 text-rose-500" />
                  <h2 className="text-xl font-bold text-slate-900">Support Needs Assessment</h2>
                </div>
                {isEditingProfile ? (
                  <textarea 
                    value={profileData.supportNeeds || ''}
                    onChange={(e) => setProfileData({...profileData, supportNeeds: e.target.value})}
                    placeholder="Enter physical, cognitive, or behavioral support requirements..."
                    className="w-full p-4 border-2 border-indigo-100 rounded-xl min-h-[120px] outline-none focus:border-indigo-500"
                  />
                ) : (
                  <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">
                    {profileData.supportNeeds || 'No support needs documented yet.'}
                  </p>
                )}
              </div>
            </div>

            {/* Sidebar Data */}
            <div className="space-y-6">
              {/* Emergency Contacts */}
              <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <HeartPulse className="w-5 h-5 text-rose-500" />
                  <h2 className="text-lg font-bold text-slate-900">Emergency Contact</h2>
                </div>
                {isEditingProfile ? (
                  <div className="space-y-4">
                    <input placeholder="Contact Name" value={profileData.emergencyName || ''} onChange={(e) => setProfileData({...profileData, emergencyName: e.target.value})} className="w-full p-2 border rounded-lg" />
                    <input placeholder="Relationship" value={profileData.emergencyRelation || ''} onChange={(e) => setProfileData({...profileData, emergencyRelation: e.target.value})} className="w-full p-2 border rounded-lg" />
                    <input placeholder="Phone Number" value={profileData.emergencyPhone || ''} onChange={(e) => setProfileData({...profileData, emergencyPhone: e.target.value})} className="w-full p-2 border rounded-lg" />
                  </div>
                ) : (
                  <div className="bg-rose-50 p-4 rounded-2xl border border-rose-100">
                    <p className="font-bold text-rose-900">{profileData.emergencyName || 'Not Set'}</p>
                    <p className="text-sm text-rose-700">{profileData.emergencyRelation || 'Relation: Unknown'}</p>
                    <div className="flex items-center gap-2 mt-2 pt-2 border-t border-rose-200/50">
                      <Phone className="w-4 h-4 text-rose-600" />
                      <span className="font-medium text-rose-800">{profileData.emergencyPhone || '-'}</span>
                    </div>
                  </div>
                )}
              </div>
              
              {/* Quick Info */}
              <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center gap-2 text-slate-800 font-bold">
                  <Info className="w-5 h-5 text-indigo-500" />
                  Quick Details
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-slate-500">Plan Manager</span>
                    <span className="font-medium text-slate-900">{profileData.planManager || 'Self'}</span>
                  </div>
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-slate-500">Living Setup</span>
                    <span className="font-medium text-slate-900">{profileData.livingSetup || 'Not Listed'}</span>
                  </div>
                  <div className="flex justify-between pb-2">
                    <span className="text-slate-500">Last Review</span>
                    <span className="font-medium text-slate-900">{profileData.lastReview || 'N/A'}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Plan Tab */}
        {activeTab === 'plan' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <h2 className="text-2xl font-bold text-slate-900">NDIS Funding & Documents</h2>
            
            <div className="flex flex-wrap items-center gap-4">
              <label className="flex items-center gap-2 bg-indigo-50 text-indigo-700 px-6 py-3 rounded-xl font-bold border-2 border-indigo-200 cursor-pointer hover:bg-indigo-100 transition">
                <FileText className="w-5 h-5" />
                {isPlanParsing ? 'Interpreting...' : 'Upload PDF Plan Extract'}
                <input type="file" accept="application/pdf" className="hidden" onChange={handlePlanUpload} disabled={isPlanParsing} />
              </label>
              
              {parsedData && (
                <button 
                  onClick={handleSummarizePlan} 
                  disabled={isSummarizing}
                  className="flex items-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-xl font-bold hover:bg-slate-800 transition disabled:opacity-50"
                >
                  <Sparkles className="w-5 h-5 text-amber-400" />
                  {isSummarizing ? 'Summarizing...' : 'Summarize with Deep Logic AI'}
                </button>
              )}
            </div>

            {versions.length > 0 && <DocumentHistory versions={versions} onRevert={handleRevert} />}
            {!parsedData && <ManualPlanInput onSave={setParsedData} />}
            
            {planSummary && (
              <div className="bg-indigo-50 p-6 rounded-2xl border border-indigo-100 text-indigo-900">
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles className="w-5 h-5 text-indigo-600" />
                  <h3 className="font-bold text-lg">Deep Logic Analysis</h3>
                </div>
                <p className="leading-relaxed whitespace-pre-wrap">{planSummary}</p>
              </div>
            )}
            
            {parsedData && <PlanDetails data={parsedData} onUpdateBudget={handleUpdateBudget} />}
            <div className="mt-8 pt-8 border-t">
              <PlanInterpreter />
            </div>
          </div>
        )}

        {/* Goals Tab */}
        {activeTab === 'goals' && (
          <div className="space-y-6">
            <GoalManager participantContext={parsedData ? `Plan Data: ${JSON.stringify(parsedData)}` : `Participant: ${participant.fullName}`} />
          </div>
        )}

        {/* Notes & History Tab */}
        {activeTab === 'notes' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-slate-900">Progress History</h2>
              <button 
                onClick={() => navigate('/voice-notes')}
                className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-indigo-700 transition"
              >
                Create Progress Note <ExternalLink className="w-4 h-4" />
              </button>
            </div>
            
            <div className="space-y-4 mt-6">
              {notes.length === 0 ? (
                <div className="text-center p-12 bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl">
                  <Clock className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                  <h3 className="text-lg font-bold text-slate-700">No History Available</h3>
                  <p className="text-slate-500">Record voice notes or add incident reports to build a timeline.</p>
                </div>
              ) : (
                notes.map((note) => (
                  <div key={note.id} className="p-6 bg-white border border-slate-200 rounded-2xl shadow-sm hover:border-indigo-200 transition-colors">
                    <div className="flex items-center justify-between mb-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                        note.category === 'Incident' ? 'bg-rose-100 text-rose-700' :
                        note.category === 'Goal Progress' ? 'bg-emerald-100 text-emerald-700' :
                        'bg-indigo-50 text-indigo-700'
                      }`}>
                        {note.category || note.type || 'Update'}
                      </span>
                      <span className="text-sm font-medium text-slate-400">
                        {new Date(note.createdAt?.seconds ? note.createdAt.seconds * 1000 : note.date || Date.now()).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">{note.content}</p>
                    <div className="mt-4 pt-4 border-t border-slate-100 text-xs font-medium text-slate-400">
                      Author ID: {note.createdBy || 'System'}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
        {/* Reports Tab */}
        {activeTab === 'reports' && (
          <AIReportGenerator participant={participant} notes={notes} parsedData={parsedData} />
        )}
      </div>
    </div>
  );
}

