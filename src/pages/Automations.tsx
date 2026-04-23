import React, { useState, useEffect } from 'react';
import { Zap, Settings2, Loader2 } from 'lucide-react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { dbService } from '../services/db';

const PREDEFINED_AUTOMATIONS = [
  { id: 'auto_1', name: 'Invoice Auto-Generation', description: 'Automatically generate invoices for completed shifts at the end of the week.', rule: 'IF shift.status == "completed" AND time == "Friday 17:00" THEN generate_invoice()', color: 'blue' },
  { id: 'auto_2', name: 'Plan Expiry Alerts', description: 'Send an alert to the coordinator 30 days before a participant\'s NDIS plan expires.', rule: 'IF plan.endDate - currentDate <= 30 days THEN send_alert(coordinator)', color: 'rose' },
  { id: 'auto_3', name: 'Shift Gap Notifications', description: 'Notify available support workers when a shift becomes vacant within 48 hours.', rule: 'IF shift.status == "vacant" AND shift.startTime - currentDate <= 48 hours THEN notify_available_workers()', color: 'amber' },
  { id: 'auto_4', name: 'Compliance Document Expiry', description: 'Alert HR and the staff member 14 days before a First Aid or Worker Screening check expires.', rule: 'IF document.expiryDate - currentDate <= 14 days THEN send_alert(hr, staff)', color: 'rose' },
  { id: 'auto_5', name: 'Budget Utilization Warning', description: 'Send a notification when a participant\'s budget utilization reaches 85%.', rule: 'IF participant.budget.utilized >= 85% THEN send_notification(coordinator)', color: 'amber' },
  { id: 'auto_6', name: 'Incident Report Follow-up', description: 'Create a task for the manager to review an incident report 24 hours after it is submitted.', rule: 'IF incident.status == "submitted" AND timeSince(incident.createdAt) >= 24 hours THEN create_task(manager)', color: 'indigo' },
  { id: 'auto_7', name: 'Welcome Email Sequence', description: 'Send a welcome email and onboarding pack to new participants when their profile is created.', rule: 'IF participant.created == true THEN send_email(participant, "welcome_pack")', color: 'emerald' },
  { id: 'auto_8', name: 'Timesheet Reminder', description: 'Send an SMS reminder to support workers who haven\'t submitted their timesheets by Friday 5 PM.', rule: 'IF timesheet.status == "missing" AND time == "Friday 17:00" THEN send_sms(worker)', color: 'blue' },
  { id: 'auto_9', name: 'Progress Note Prompt', description: 'Send a reminder to support workers to submit progress notes 1 hour after their shift ends.', rule: 'IF shift.status == "completed" AND timeSince(shift.endTime) >= 1 hour AND note.exists == false THEN send_reminder(worker)', color: 'indigo' },
  { id: 'auto_10', name: 'Service Agreement Renewal', description: 'Create a task to draft a new service agreement 60 days before the current one expires.', rule: 'IF agreement.endDate - currentDate <= 60 days THEN create_task(coordinator)', color: 'emerald' },
];

const colorMap: Record<string, { bg: string, text: string }> = {
  blue: { bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-600 dark:text-blue-400' },
  rose: { bg: 'bg-rose-100 dark:bg-rose-900/30', text: 'text-rose-600 dark:text-rose-400' },
  amber: { bg: 'bg-amber-100 dark:bg-amber-900/30', text: 'text-amber-600 dark:text-amber-400' },
  indigo: { bg: 'bg-indigo-100 dark:bg-indigo-900/30', text: 'text-indigo-600 dark:text-indigo-400' },
  emerald: { bg: 'bg-emerald-100 dark:bg-emerald-900/30', text: 'text-emerald-600 dark:text-emerald-400' },
};

interface SavedAutomation {
  id: string;
  predefinedId: string;
  active: boolean;
}

export function Automations() {
  const [savedAutomations, setSavedAutomations] = useState<SavedAutomation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = dbService.subscribeToCollection('automations', (data) => {
      setSavedAutomations(data as SavedAutomation[]);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const toggleActive = async (predefinedId: string, currentStatus: boolean) => {
    const saved = savedAutomations.find(a => a.predefinedId === predefinedId);
    if (saved) {
      await dbService.update('automations', saved.id, { active: !currentStatus });
    } else {
      await dbService.add('automations', { predefinedId, active: true });
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Automations & Workflows</h1>
          <p className="text-slate-500 mt-1">Pre-configured NDIS automations to streamline your operations.</p>
        </div>
      </div>
      
      {loading ? (
        <div className="flex justify-center items-center p-12">
          <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {PREDEFINED_AUTOMATIONS.map((auto) => {
            const saved = savedAutomations.find(a => a.predefinedId === auto.id);
            const isActive = saved ? saved.active : false;
            const colors = colorMap[auto.color] || colorMap.blue;

            return (
              <Card key={auto.id} className="p-6 border-2 border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-xl ${colors.bg} ${colors.text}`}>
                      <Zap className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-slate-900 dark:text-white">{auto.name}</h3>
                      <p className="text-sm text-slate-500 mt-1">{auto.description}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => toggleActive(auto.id, isActive)}
                    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${isActive ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-700'}`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isActive ? 'translate-x-6' : 'translate-x-1'}`} />
                  </button>
                </div>
                <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl text-sm font-mono text-slate-600 dark:text-slate-400 border border-slate-100 dark:border-slate-800">
                  {auto.rule}
                </div>
                <div className="mt-4 flex justify-end">
                  <Button variant="outline" size="sm" className="text-slate-600 dark:text-slate-400">
                    <Settings2 className="w-4 h-4 mr-2" /> Configure
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
