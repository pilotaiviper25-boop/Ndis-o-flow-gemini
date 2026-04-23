import { useState, useEffect, useRef } from 'react';
import { User, Mic, FileText, Send, MicOff, Volume2, VolumeX, Mail, Phone, MapPin, ShieldCheck, HeartPulse, Loader2, Info } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { useOutletContext } from 'react-router-dom';
import { dbService } from '../services/db';
import { auth } from '../firebase';
import { cn } from '@/lib/utils';
import Markdown from 'react-markdown';

// Use standard process.env mapped by vite config in this environment
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

interface Availability {
  preferredDays: string[];
  preferredTimes: { start: string; end: string };
  unavailability: { start: string; end: string; reason: string }[];
}

export function Profile() {
  const context = useOutletContext<{ userProfile?: any }>();
  const userProfile = context?.userProfile;
  const role = userProfile?.role || '';

  const [activeTab, setActiveTab] = useState('details');
  const [availability, setAvailability] = useState<Availability>({
    preferredDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    preferredTimes: { start: '09:00', end: '17:00' },
    unavailability: []
  });
  
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: 'Hello! I am your AI assistant. How can I help you today?' }
  ]);
  const [input, setInput] = useState('');
  const [notes, setNotes] = useState<string[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(true);
  const recognitionRef = useRef<any>(null);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);
  
  const [profileData, setProfileData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    ndisId: '',
    screeningExpiry: '',
    firstAidExpiry: '',
  });

  useEffect(() => {
    if (userProfile && !isEditing) {
      // Only reset the profile data from context if we aren't actively editing it
      // This prevents the inputs from being overwritten by delayed snapshots
      const parts = (userProfile.displayName || '').split(' ');
      setProfileData({
        firstName: userProfile.firstName || parts[0] || '',
        lastName: userProfile.lastName || parts.slice(1).join(' ') || '',
        email: auth.currentUser?.email || userProfile.email || '',
        phone: userProfile.phone || '',
        address: userProfile.address || '',
        ndisId: userProfile.ndisId || '',
        screeningExpiry: userProfile.screeningExpiry || '',
        firstAidExpiry: userProfile.firstAidExpiry || '',
      });
      
      if (userProfile.availability) {
        setAvailability(userProfile.availability);
      }
    }
  }, [userProfile, isEditing]);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setProfileData({
      ...profileData,
      [e.target.name]: e.target.value
    });
  };

  const handleSaveProfile = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!auth.currentUser) return;
    
    setIsSaving(true);
    setSaveError(null);
    setSaveSuccess(false);
    try {
      const payload: any = {
        firstName: profileData.firstName,
        lastName: profileData.lastName,
        phone: profileData.phone,
        address: profileData.address,
        ndisId: profileData.ndisId,
        screeningExpiry: profileData.screeningExpiry,
        firstAidExpiry: profileData.firstAidExpiry,
        displayName: `${profileData.firstName} ${profileData.lastName}`.trim()
      };
      
      // Preserve email strictly
      if (profileData.email) payload.email = profileData.email;
      
      // Only set role if we actually have one resolved from context
      if (role) {
        payload.role = role;
      }

      if (role === 'SUPPORT_WORKER') {
        payload.availability = availability;
      }
      
      await dbService.setGlobal('users', auth.currentUser.uid, payload);
      
      // Successfully saved
      setIsEditing(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (error: any) {
      console.error("Error saving profile", error);
      setSaveError(error.message || "Failed to save profile. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        setIsListening(false);
      };
      recognitionRef.current.onend = () => setIsListening(false);
    }
  }, []);

  const sendMessage = async (text: string) => {
    if (!text.trim()) return;
    const userMessage: Message = { role: 'user', content: text };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    try {
      if (!process.env.GEMINI_API_KEY) {
        throw new Error("GEMINI_API_KEY is not configured.");
      }
      
      const systemContext = `
      CURRENT CONTEXT & DATA:
      - User: ${profileData.firstName} ${profileData.lastName} (${role})
      `;

      const prompt = `You are an AI assistant helping an NDIS professional. 
      ${systemContext}
      User request: "${text}"`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });
      const aiResponseText = response.text || 'No response';
      const aiMessage: Message = { role: 'assistant', content: aiResponseText };
      setMessages(prev => [...prev, aiMessage]);

      if (isVoiceEnabled && 'speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(aiResponseText);
        window.speechSynthesis.speak(utterance);
      }
    } catch (error: any) {
      console.error('AI Error:', error);
      setMessages(prev => [...prev, { role: 'system', content: `Error communicating with AI: ${error.message || 'Unknown error'}` }]);
    } finally {
      setIsTyping(false);
    }
  };

  const toggleVoice = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      recognitionRef.current?.start();
      setIsListening(true);
    }
  };

  const saveNote = (content: string) => {
    setNotes(prev => [...prev, content]);
  };

  const roleLabels: Record<string, string> = {
    'PROVIDER_ADMIN': 'Provider Admin',
    'SUPPORT_WORKER': 'Support Worker',
    'PARTICIPANT': 'Participant',
    'SUPER_ADMIN': 'Super Admin',
    '': 'User Profile'
  };

  const roleTitle = roleLabels[role] || role;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 sm:space-y-8 min-h-screen bg-slate-50">
      
      {/* Header and Title */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between border-b-2 border-slate-200 pb-6 gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">Profile & Settings</h1>
          <p className="text-slate-500 font-medium mt-2">Manage your personal information and preferences.</p>
        </div>
      </div>
      
      {/* Tab Navigation */}
      <div className="flex overflow-x-auto hide-scrollbar gap-2 pb-2">
        <button
          onClick={() => setActiveTab('details')}
          className={cn(
            "px-5 py-2.5 rounded-full font-semibold transition-all whitespace-nowrap text-sm sm:text-base border-2",
            activeTab === 'details' 
              ? "bg-indigo-50 border-indigo-500 text-indigo-700 shadow-sm" 
              : "bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50"
          )}
        >
          Personal Details
        </button>
        
        {role === 'SUPPORT_WORKER' && (
          <button
            onClick={() => setActiveTab('availability')}
            className={cn(
              "px-5 py-2.5 rounded-full font-semibold transition-all whitespace-nowrap text-sm sm:text-base border-2",
              activeTab === 'availability' 
                ? "bg-indigo-50 border-indigo-500 text-indigo-700 shadow-sm" 
                : "bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50"
            )}
          >
            Availability
          </button>
        )}

        <button
          onClick={() => setActiveTab('assistant')}
          className={cn(
            "px-5 py-2.5 rounded-full font-semibold transition-all whitespace-nowrap text-sm sm:text-base border-2",
            activeTab === 'assistant' 
              ? "bg-indigo-50 border-indigo-500 text-indigo-700 shadow-sm" 
              : "bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50"
          )}
        >
          AI Assistant
        </button>
      </div>

      <div className="pt-2">
        {activeTab === 'details' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
            {/* Left Column: Avatar & Quick Info */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-white p-6 sm:p-8 rounded-3xl border-2 border-slate-200 shadow-sm flex flex-col items-center text-center relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-r from-indigo-500 to-purple-500 opacity-20"></div>
                <div className="relative mb-4 mt-4">
                  <div className="w-28 h-28 sm:w-32 sm:h-32 bg-white rounded-full flex items-center justify-center border-4 border-white shadow-xl overflow-hidden z-10 relative object-cover">
                    <User className="w-14 h-14 sm:w-16 sm:h-16 text-indigo-300" />
                  </div>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-2">{profileData.firstName} {profileData.lastName}</h2>
                <div className="inline-flex items-center gap-1.5 mt-2 px-3 py-1 bg-indigo-50 text-indigo-700 font-bold text-xs rounded-full">
                  <ShieldCheck className="w-4 h-4" />
                  {roleTitle}
                </div>
              </div>

              {role === 'SUPPORT_WORKER' && (
                <div className="bg-white p-6 rounded-3xl border-2 border-slate-200 shadow-sm space-y-4">
                  <h3 className="font-bold text-lg text-slate-900 flex items-center gap-2 border-b-2 border-slate-100 pb-3">
                    <HeartPulse className="w-5 h-5 text-rose-500" />
                    Credentials
                  </h3>
                  <div className="space-y-3 pt-2">
                    <div className="p-4 bg-slate-50 rounded-2xl border-2 border-slate-100">
                      <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">NDIS Worker Screening</p>
                      <p className="font-bold text-slate-900">{profileData.ndisId || 'Not provided'}</p>
                      <p className="text-xs text-emerald-600 font-semibold mt-1">Valid until {profileData.screeningExpiry || 'N/A'}</p>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-2xl border-2 border-slate-100">
                      <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">First Aid & CPR</p>
                      <p className="text-xs text-emerald-600 font-semibold">Valid until {profileData.firstAidExpiry || 'N/A'}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-8">
              <div className="bg-white p-6 sm:p-8 rounded-3xl border-2 border-slate-200 shadow-sm">
                <div className="flex flex-row justify-between items-center border-b-2 border-slate-100 pb-5 mb-6">
                  <h3 className="font-bold text-xl text-slate-900">Personal Information</h3>
                  
                  {isEditing ? (
                    <button 
                      type="button"
                      onClick={() => handleSaveProfile()}
                      disabled={isSaving}
                      className={cn(
                        "px-5 py-2.5 rounded-xl font-bold text-sm transition-all shadow-sm active:scale-95 flex items-center gap-2",
                        "bg-emerald-500 hover:bg-emerald-600 text-white shadow-emerald-500/20",
                        isSaving && "opacity-70 cursor-not-allowed"
                      )}
                    >
                      {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
                      {isSaving ? 'Saving...' : 'Save Changes'}
                    </button>
                  ) : (
                    <button 
                      type="button"
                      onClick={() => setIsEditing(true)}
                      className="px-5 py-2.5 rounded-xl font-bold text-sm transition-all shadow-sm active:scale-95 flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-600/20"
                    >
                      Edit Profile
                    </button>
                  )}
                </div>
                
                {saveSuccess && (
                  <div className="mb-6 p-4 bg-emerald-50 border-2 border-emerald-200 rounded-xl text-emerald-700 text-sm font-bold flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
                    <ShieldCheck className="w-5 h-5 shrink-0" />
                    <span>Profile updated successfully!</span>
                  </div>
                )}
                
                {saveError && (
                  <div className="mb-6 p-4 bg-red-50 border-2 border-red-200 rounded-xl text-red-700 text-sm font-bold flex items-start gap-2">
                    <Info className="w-5 h-5 shrink-0 mt-0.5" />
                    <div>
                      <p>Error saving changes</p>
                      <p className="text-red-500 font-medium text-xs mt-1">{saveError}</p>
                    </div>
                  </div>
                )}
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2.5">
                    <label className="text-sm font-bold text-slate-700 pl-1">First Name</label>
                    <input 
                      type="text" 
                      name="firstName"
                      value={profileData.firstName}
                      onChange={handleProfileChange}
                      disabled={!isEditing}
                      className="w-full p-3.5 bg-slate-50 border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:bg-white disabled:opacity-60 disabled:bg-slate-100 transition-colors font-medium text-slate-900"
                    />
                  </div>
                  <div className="space-y-2.5">
                    <label className="text-sm font-bold text-slate-700 pl-1">Last Name</label>
                    <input 
                      type="text" 
                      name="lastName"
                      value={profileData.lastName}
                      onChange={handleProfileChange}
                      disabled={!isEditing}
                      className="w-full p-3.5 bg-slate-50 border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:bg-white disabled:opacity-60 disabled:bg-slate-100 transition-colors font-medium text-slate-900"
                    />
                  </div>
                  <div className="space-y-2.5">
                    <label className="text-sm font-bold text-slate-700 pl-1 flex items-center gap-2"><Mail className="w-4 h-4 text-slate-400" /> Email Address</label>
                    <input 
                      type="email" 
                      name="email"
                      value={profileData.email}
                      onChange={handleProfileChange}
                      disabled={true} // Email should usually be immutable, controlled by Firebase Auth
                      title="Email cannot be changed directly"
                      className="w-full p-3.5 bg-slate-100 border-2 border-slate-200 rounded-xl cursor-not-allowed opacity-70 font-medium text-slate-900"
                    />
                  </div>
                  <div className="space-y-2.5">
                    <label className="text-sm font-bold text-slate-700 pl-1 flex items-center gap-2"><Phone className="w-4 h-4 text-slate-400" /> Phone Number</label>
                    <input 
                      type="tel" 
                      name="phone"
                      value={profileData.phone}
                      onChange={handleProfileChange}
                      disabled={!isEditing}
                      className="w-full p-3.5 bg-slate-50 border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:bg-white disabled:opacity-60 disabled:bg-slate-100 transition-colors font-medium text-slate-900"
                    />
                  </div>
                  <div className="space-y-2.5 sm:col-span-2">
                    <label className="text-sm font-bold text-slate-700 pl-1 flex items-center gap-2"><MapPin className="w-4 h-4 text-slate-400" /> Residential Address</label>
                    <input 
                      type="text" 
                      name="address"
                      value={profileData.address}
                      onChange={handleProfileChange}
                      disabled={!isEditing}
                      className="w-full p-3.5 bg-slate-50 border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:bg-white disabled:opacity-60 disabled:bg-slate-100 transition-colors font-medium text-slate-900"
                    />
                  </div>
                  
                  {role === 'SUPPORT_WORKER' && (
                    <>
                      <div className="space-y-2.5">
                        <label className="text-sm font-bold text-slate-700 pl-1">NDIS Worker Screening ID</label>
                        <input 
                          type="text" 
                          name="ndisId"
                          value={profileData.ndisId}
                          onChange={handleProfileChange}
                          disabled={!isEditing}
                          className="w-full p-3.5 bg-slate-50 border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:bg-white disabled:opacity-60 disabled:bg-slate-100 transition-colors font-medium text-slate-900"
                        />
                      </div>
                      <div className="space-y-2.5">
                        <label className="text-sm font-bold text-slate-700 pl-1">Screening Expiry</label>
                        <div className="relative">
                          <input 
                            type="date" 
                            name="screeningExpiry"
                            value={profileData.screeningExpiry}
                            onChange={handleProfileChange}
                            disabled={!isEditing}
                            className="w-full p-3.5 bg-slate-50 border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:bg-white disabled:opacity-60 disabled:bg-slate-100 transition-colors font-medium text-slate-900 appearance-none"
                          />
                           <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
                              <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                           </div>
                        </div>
                      </div>
                      <div className="space-y-2.5">
                        <label className="text-sm font-bold text-slate-700 pl-1">First Aid Expiry</label>
                        <div className="relative">
                          <input 
                            type="date" 
                            name="firstAidExpiry"
                            value={profileData.firstAidExpiry}
                            onChange={handleProfileChange}
                            disabled={!isEditing}
                            className="w-full p-3.5 bg-slate-50 border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:bg-white disabled:opacity-60 disabled:bg-slate-100 transition-colors font-medium text-slate-900 appearance-none"
                          />
                           <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
                              <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                           </div>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'availability' && role === 'SUPPORT_WORKER' && (
          <div className="bg-white p-6 sm:p-8 rounded-3xl border-2 border-slate-200 shadow-sm space-y-8 animate-in fade-in duration-300">
            <h2 className="text-2xl font-bold text-slate-900 border-b-2 border-slate-100 pb-4">Availability Management</h2>
            
            <div className="space-y-6">
              <div className="bg-slate-50 p-6 rounded-2xl border-2 border-slate-100">
                <label className="block text-sm font-bold text-slate-700 mb-4">Preferred Working Days</label>
                <div className="flex flex-wrap gap-3">
                  {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(day => (
                    <button
                      key={day}
                      onClick={() => setAvailability(prev => ({
                        ...prev,
                        preferredDays: prev.preferredDays.includes(day) 
                          ? prev.preferredDays.filter(d => d !== day)
                          : [...prev.preferredDays, day]
                      }))}
                      className={cn(
                        "px-4 py-2 rounded-xl text-sm font-bold transition-all border-2",
                        availability.preferredDays.includes(day) 
                          ? "bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-200" 
                          : "bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-100"
                      )}
                    >
                      {day}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-slate-50 p-6 rounded-2xl border-2 border-slate-100">
                <div className="space-y-2.5">
                  <label className="block text-sm font-bold text-slate-700 pl-1">Standard Start Time</label>
                  <input 
                    type="time" 
                    value={availability.preferredTimes.start} 
                    onChange={e => setAvailability(prev => ({ ...prev, preferredTimes: { ...prev.preferredTimes, start: e.target.value } }))} 
                    className="w-full p-3.5 bg-white border-2 border-slate-200 rounded-xl focus:border-indigo-500 font-medium text-slate-900" 
                  />
                </div>
                <div className="space-y-2.5">
                  <label className="block text-sm font-bold text-slate-700 pl-1">Standard End Time</label>
                  <input 
                    type="time" 
                    value={availability.preferredTimes.end} 
                    onChange={e => setAvailability(prev => ({ ...prev, preferredTimes: { ...prev.preferredTimes, end: e.target.value } }))} 
                    className="w-full p-3.5 bg-white border-2 border-slate-200 rounded-xl focus:border-indigo-500 font-medium text-slate-900" 
                  />
                </div>
              </div>

              <div className="bg-slate-50 p-6 rounded-2xl border-2 border-slate-100">
                <div className="flex justify-between items-center mb-4">
                  <label className="block text-sm font-bold text-slate-700">Planned Leave / Unavailability</label>
                  <button 
                    onClick={() => setAvailability(prev => ({ ...prev, unavailability: [...prev.unavailability, { start: '', end: '', reason: '' }] }))} 
                    className="text-indigo-600 font-bold text-sm bg-indigo-50 px-3 py-1.5 rounded-lg hover:bg-indigo-100"
                  >
                    + Add Time Off
                  </button>
                </div>
                
                {availability.unavailability.length === 0 ? (
                  <div className="text-center p-6 bg-white rounded-xl border border-dashed border-slate-300">
                    <p className="text-slate-500 font-medium text-sm">No upcoming unavailability periods scheduled.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {availability.unavailability.map((period, i) => (
                      <div key={i} className="flex flex-col sm:flex-row gap-3 items-center bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
                        <div className="grid grid-cols-2 flex-grow gap-3 w-full sm:w-auto">
                          <input type="date" value={period.start} onChange={e => setAvailability(prev => ({ ...prev, unavailability: prev.unavailability.map((p, idx) => idx === i ? { ...p, start: e.target.value } : p) }))} className="border-2 border-slate-200 rounded-lg p-2.5 text-sm font-medium w-full" />
                          <input type="date" value={period.end} onChange={e => setAvailability(prev => ({ ...prev, unavailability: prev.unavailability.map((p, idx) => idx === i ? { ...p, end: e.target.value } : p) }))} className="border-2 border-slate-200 rounded-lg p-2.5 text-sm font-medium w-full" />
                        </div>
                        <input type="text" value={period.reason} onChange={e => setAvailability(prev => ({ ...prev, unavailability: prev.unavailability.map((p, idx) => idx === i ? { ...p, reason: e.target.value } : p) }))} className="border-2 border-slate-200 rounded-lg p-2.5 text-sm font-medium flex-1 w-full sm:w-auto" placeholder="Reason (e.g. Vacation)" />
                        <button onClick={() => setAvailability(prev => ({ ...prev, unavailability: prev.unavailability.filter((_, idx) => idx !== i) }))} className="text-red-500 hover:bg-red-50 p-2.5 rounded-lg font-bold text-sm w-full sm:w-auto text-center border-2 border-transparent hover:border-red-100 transition-colors">Delete</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              
              <div className="flex justify-end pt-4">
                <button 
                  onClick={handleSaveProfile}
                  disabled={isSaving}
                  className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl flex items-center gap-2 shadow-sm shadow-indigo-200 disabled:opacity-70"
                >
                  {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
                  Save Availability
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'assistant' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-300">
            {/* Chat Area */}
            <div className="lg:col-span-2 bg-white rounded-3xl border-2 border-slate-200 shadow-sm flex flex-col h-[600px] overflow-hidden">
              <div className="p-4 border-b-2 border-slate-100 bg-slate-50 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600">
                    <SparklesIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900">NDIS Assistant</h2>
                    <p className="text-xs font-medium text-slate-500">Powered by Gemini</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsVoiceEnabled(!isVoiceEnabled)}
                    className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors"
                    title={isVoiceEnabled ? "Mute AI Voice" : "Enable AI Voice"}
                  >
                    {isVoiceEnabled ? <Volume2 className="w-5 h-5 text-emerald-600" /> : <VolumeX className="w-5 h-5" />}
                  </button>
                </div>
              </div>
              
              <div ref={chatScrollRef} className="flex-1 p-4 lg:p-6 overflow-y-auto bg-slate-50 space-y-6">
                {messages.map((msg, i) => (
                  <div key={i} className={cn(
                    "max-w-[85%] rounded-2xl p-4 shadow-sm",
                    msg.role === 'user' ? "bg-indigo-600 text-white ml-auto rounded-tr-sm" : 
                    msg.role === 'system' ? "bg-red-50 border border-red-200 text-red-700 mx-auto text-sm text-center" :
                    "bg-white border-2 border-slate-200 text-slate-700 mr-auto rounded-tl-sm markdown-body text-sm sm:text-base"
                  )}>
                    {msg.role === 'assistant' ? (
                      <Markdown>{msg.content}</Markdown>
                    ) : (
                      <p className="font-medium">{msg.content}</p>
                    )}
                  </div>
                ))}
                {isTyping && (
                  <div className="max-w-[85%] bg-white border-2 border-slate-200 rounded-2xl rounded-tl-sm p-4 mr-auto flex items-center gap-2 text-slate-500">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                      <div className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                      <div className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                )}
              </div>
              
              <div className="p-4 bg-white border-t-2 border-slate-100">
                <div className="flex items-center gap-2 bg-slate-50 border-2 border-slate-200 rounded-2xl p-2 focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-500/10 transition-all">
                  <button 
                    onClick={toggleVoice} 
                    className={cn(
                      "p-3 rounded-xl transition-colors",
                      isListening ? "bg-rose-500 text-white animate-pulse" : "bg-white text-slate-500 hover:text-indigo-600 shadow-sm border border-slate-200"
                    )}
                  >
                    {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                  </button>
                  <input 
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        sendMessage(input);
                      }
                    }}
                    className="flex-1 bg-transparent border-none focus:ring-0 px-2 py-2 text-slate-900 placeholder:text-slate-400 font-medium" 
                    placeholder="Ask about NDIS code, analyze notes, draft replies..." 
                  />
                  <button 
                    onClick={() => sendMessage(input)} 
                    disabled={!input.trim() || isTyping}
                    className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white p-3 rounded-xl transition-colors shadow-sm"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>

            {/* AI Saved Notes Area */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border-2 border-slate-200 shadow-sm h-[600px] flex flex-col">
              <h2 className="text-lg font-bold text-slate-900 border-b-2 border-slate-100 pb-3 mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5 text-indigo-500" />
                Saved Outputs
              </h2>
              
              <div className="flex-1 overflow-y-auto space-y-4 hide-scrollbar">
                {notes.length === 0 ? (
                  <div className="text-center py-10 px-4 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 h-full flex flex-col items-center justify-center">
                    <Info className="w-8 h-8 text-slate-400 mb-2" />
                    <p className="text-slate-500 font-medium text-sm">No saved outputs yet.</p>
                    <p className="text-slate-400 text-xs mt-1">Save useful AI responses here for quick reference.</p>
                  </div>
                ) : (
                  notes.map((note, i) => (
                    <div key={i} className="p-4 bg-amber-50 border-2 border-amber-100 rounded-2xl text-sm font-medium text-slate-800 relative group">
                      <div className="line-clamp-6 markdown-body text-xs">
                        <Markdown>{note}</Markdown>
                      </div>
                      <button 
                         onClick={() => {
                           navigator.clipboard.writeText(note);
                           alert('Copied to clipboard');
                         }}
                         className="opacity-0 group-hover:opacity-100 absolute top-2 right-2 p-1.5 bg-white text-slate-500 hover:text-indigo-600 shadow-sm border border-slate-200 rounded-lg transition-all"
                         title="Copy"
                      >
                        <FileText className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
              
              <button 
                onClick={() => {
                  const lastAssistantMessage = messages.filter(m => m.role === 'assistant').pop();
                  if (lastAssistantMessage) saveNote(lastAssistantMessage.content);
                }}
                disabled={messages.filter(m => m.role === 'assistant').length === 0}
                className="mt-4 w-full flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed text-slate-700 font-bold p-3 rounded-xl transition-colors border-2 border-transparent hover:border-slate-300"
              >
                <FileText className="w-4 h-4" /> Save Last AI Response
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function SparklesIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
      <path d="M5 3v4" />
      <path d="M19 17v4" />
      <path d="M3 5h4" />
      <path d="M17 19h4" />
    </svg>
  );
}
