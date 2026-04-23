import React, { useState, useEffect } from 'react';
import { dbService } from '../services/db';
import { Calendar, Target, FileText, CheckCircle2, Clock, PhoneCall, ChevronRight, User } from 'lucide-react';

interface ParticipantStatus {
  id: string;
  fullName: string;
  goals?: string;
  planManager?: string;
}

export function ParticipantPortal() {
  const [participant, setParticipant] = useState<ParticipantStatus | null>(null);
  const [upcomingServices, setUpcomingServices] = useState<any[]>([]);
  const [goals, setGoals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // In a real app, the participant's ID would be derived from their authenticated session.
  // For demo, we just fetch a participant or show empty state representing "My Portal".
  useEffect(() => {
    const fetchPortalData = async () => {
      try {
        const pList = await dbService.getAll('participants');
        if (pList && pList.length > 0) {
          // Default to the first participant for demo purposes
          const userProfile = pList[0] as ParticipantStatus;
          setParticipant(userProfile);

          // Build some mock upcoming services for them
          setUpcomingServices([
            { id: 1, title: 'In-home Support', time: 'Tomorrow, 9:00 AM', worker: 'Jane Doe', type: 'Core' },
            { id: 2, title: 'Community Access', time: 'Friday, 1:00 PM', worker: 'Mark Smith', type: 'Capacity Building' }
          ]);

          // Mock Goals derived from their profile
          setGoals([
            { id: 1, title: 'Improve conversational skills', status: 'In Progress', progress: 65 },
            { id: 2, title: 'Travel independently on bus', status: 'Pending', progress: 20 },
            { id: 3, title: 'Find part-time employment', status: 'In Progress', progress: 40 }
          ]);
        }
      } catch (err) {
        console.error('Failed to load portal data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchPortalData();
  }, []);

  if (loading) {
    return <div className="p-8 text-center"><div className="animate-spin w-8 h-8 mx-auto border-4 border-indigo-500 border-t-transparent rounded-full" /></div>;
  }

  if (!participant) {
    return (
      <div className="p-4 sm:p-8 max-w-4xl mx-auto flex items-center justify-center min-h-[50vh]">
        <div className="text-center p-8 bg-white rounded-3xl border border-slate-200">
          <User className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Participant Profile Not Found</h2>
          <p className="text-slate-500">Your account is not currently linked to an active NDIS participant profile.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
      
      {/* Header Profile - High Contrast & Big Text for Accessibility */}
      <div className="bg-indigo-600 text-white rounded-3xl p-6 sm:p-8 shadow-md relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <User className="w-40 h-40" />
        </div>
        <div className="relative z-10">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-2">Hello, {participant.fullName.split(' ')[0]}!</h1>
          <p className="text-indigo-100 text-lg sm:text-xl font-medium mb-6">Welcome to your personal NDIS dashboard.</p>
          
          <div className="flex flex-wrap gap-3">
            <button className="bg-white text-indigo-700 px-5 py-2.5 rounded-xl font-bold hover:bg-slate-50 transition shadow-sm flex items-center gap-2">
              <Calendar className="w-5 h-5" /> View Full Roster
            </button>
            <button className="bg-indigo-700 text-white px-5 py-2.5 border border-indigo-500 rounded-xl font-bold hover:bg-indigo-800 transition shadow-sm flex items-center gap-2">
              <PhoneCall className="w-5 h-5" /> Contact Support Team
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Upcoming Services Panel */}
        <div className="bg-white border-2 border-slate-200 rounded-3xl p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-blue-100 p-2.5 rounded-xl">
              <Clock className="w-6 h-6 text-blue-700" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">Upcoming Services</h2>
          </div>
          
          <div className="space-y-4">
            {upcomingServices.map(service => (
              <div key={service.id} className="border-2 border-slate-100 p-4 rounded-2xl hover:border-blue-200 transition">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-lg text-slate-900 leading-tight">{service.title}</h3>
                  <span className="text-xs font-bold uppercase tracking-wider bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full">
                    {service.type}
                  </span>
                </div>
                <p className="text-slate-600 font-medium mb-3 flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  {service.time}
                </p>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 flex items-center gap-3">
                  <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-700 font-bold">
                    {service.worker.charAt(0)}
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Support Worker</p>
                    <p className="font-bold text-slate-900">{service.worker}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <button className="w-full mt-4 py-3 text-center text-blue-600 font-bold hover:bg-blue-50 rounded-xl transition flex justify-center items-center gap-1">
            Browse full schedule <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* My Goals Panel */}
        <div className="bg-white border-2 border-slate-200 rounded-3xl p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-emerald-100 p-2.5 rounded-xl">
              <Target className="w-6 h-6 text-emerald-700" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">My Goals</h2>
          </div>

          <div className="space-y-5">
            {goals.map(goal => (
              <div key={goal.id} className="group">
                <div className="flex justify-between items-end mb-2">
                  <h3 className="font-bold text-slate-900 pr-4">{goal.title}</h3>
                  <span className="text-sm font-bold text-emerald-600">{goal.progress}%</span>
                </div>
                <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden border border-slate-200">
                  <div 
                    className="h-full bg-emerald-500 rounded-full transition-all duration-1000"
                    style={{ width: `${goal.progress}%` }}
                  />
                </div>
                <p className="text-sm text-slate-500 font-medium mt-1.5 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> {goal.status}
                </p>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Plan Details & Budget Panel */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="bg-indigo-500 p-2.5 rounded-xl">
            <FileText className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-2xl font-bold">My NDIS Plan Overview</h2>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white/10 p-5 rounded-2xl border border-white/10">
            <p className="text-indigo-200 text-sm font-bold uppercase tracking-wider mb-1">Plan Manager</p>
            <p className="font-bold text-xl">{participant.planManager || 'Self-Managed'}</p>
          </div>
          <div className="bg-white/10 p-5 rounded-2xl border border-white/10">
            <p className="text-indigo-200 text-sm font-bold uppercase tracking-wider mb-1">Core Supports Budget</p>
            <p className="font-bold text-xl">$14,500 <span className="text-sm font-medium text-indigo-200">Remaining</span></p>
            {/* Hardcoded sample for visual representation */}
          </div>
        </div>
      </div>

    </div>
  );
}
