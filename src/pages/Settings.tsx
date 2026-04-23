import React, { useState, useEffect } from 'react';
import { User, Building, Users, Bell, Shield, CreditCard, Key, Crown, Trash2, Loader2, Save, Lock } from 'lucide-react';
import { dbService } from '../services/db';
import { cn } from '@/lib/utils';
import { auth } from '../firebase';

export function Settings() {
  const [activeTab, setActiveTab] = useState('organisation');
  const [loading, setLoading] = useState(false);

  const tabs = [
    { id: 'profile', name: 'Profile', icon: User },
    { id: 'organisation', name: 'Organisation', icon: Building },
    { id: 'users', name: 'Users & Roles', icon: Users },
    { id: 'notifications', name: 'Notifications', icon: Bell },
    { id: 'security', name: 'Security', icon: Shield },
    { id: 'billing', name: 'Billing', icon: CreditCard },
    { id: 'api', name: 'API & Integrations', icon: Key },
    { id: 'roles', name: 'Role Editor', icon: Crown },
  ];

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto min-h-screen bg-slate-50 space-y-6">
      
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Settings</h1>
        <p className="text-slate-500 font-medium mt-1">Manage your account and platform preferences</p>
      </div>

      <div className="bg-slate-100 rounded-3xl p-4 sm:p-6 pb-6">
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex items-center gap-2 px-4 py-2.5 rounded-full font-semibold text-sm transition-all border-2",
                activeTab === tab.id
                  ? "bg-white border-indigo-100 text-slate-800 shadow-sm shadow-indigo-100"
                  : "bg-transparent border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-200/50"
              )}
            >
              <tab.icon className={cn("w-4 h-4", activeTab === tab.id ? "text-indigo-500" : "")} />
              {tab.name}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 transition-all duration-300 animate-in fade-in slide-in-from-bottom-2">
        {activeTab === 'profile' && <OrganisationTab />}
        {activeTab === 'organisation' && <OrganisationTab />}
        {activeTab === 'users' && <UsersRolesTab />}
        {activeTab === 'notifications' && <NotificationsTab />}
        {activeTab === 'security' && <SecurityTab />}
        {activeTab === 'billing' && <BillingTab />}
        {activeTab === 'api' && <ApiIntegrationsTab />}
        {activeTab === 'roles' && <RoleEditorTab />}
      </div>
      
    </div>
  );
}

// -------------------------------------------------------------
// TABS
// -------------------------------------------------------------

function ProfileTab() {
  return (
    <div className="bg-white rounded-3xl border-2 border-slate-200 p-6 sm:p-8 shadow-sm">
      <h2 className="text-xl font-bold text-slate-900 mb-6">Profile Settings</h2>
      <p className="text-slate-500 font-medium">Please navigate to "My Profile" in the sidebar for personal information edits.</p>
    </div>
  );
}

function OrganisationTab() {
  return (
    <div className="bg-white rounded-3xl border-2 border-slate-200 p-6 sm:p-8 shadow-sm max-w-xl">
      <h2 className="text-xl font-bold text-slate-900 mb-6">Organisation Details</h2>
      
      <div className="space-y-5">
        <div className="space-y-1.5">
          <label className="text-sm font-semibold text-slate-700">Organisation Name</label>
          <input type="text" defaultValue="ViperDirect" className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 text-slate-800 font-medium focus:border-indigo-500 focus:ring-0 transition-colors" />
        </div>
        
        <div className="space-y-1.5">
          <label className="text-sm font-semibold text-slate-700">ABN</label>
          <input type="text" defaultValue="pilotaiviper25@gmail.com" className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 text-slate-800 font-medium focus:border-indigo-500 focus:ring-0 transition-colors" />
        </div>
        
        <div className="space-y-1.5">
          <label className="text-sm font-semibold text-slate-700">Phone</label>
          <input type="text" defaultValue="0402630306" className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 text-slate-800 font-medium focus:border-indigo-500 focus:ring-0 transition-colors" />
        </div>
        
        <div className="space-y-1.5">
          <label className="text-sm font-semibold text-slate-700">Email</label>
          <input type="email" defaultValue="pilotaiviper25@gmail.com" className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 text-slate-800 font-medium focus:border-indigo-500 focus:ring-0 transition-colors" />
        </div>
        
        <div className="space-y-1.5">
          <label className="text-sm font-semibold text-slate-700">Address</label>
          <textarea rows={2} defaultValue="Sydney NSW" className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 text-slate-800 font-medium focus:border-indigo-500 focus:ring-0 transition-colors resize-none"></textarea>
        </div>

        <button className="flex items-center gap-2 bg-[#0066FF] hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-sm active:scale-95">
          <Save className="w-4 h-4 shrink-0" />
          Save Changes
        </button>
      </div>
    </div>
  );
}

function UsersRolesTab() {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
        <h2 className="text-xl font-bold text-slate-900 mb-2">Invite Team Member</h2>
        <p className="text-slate-500 font-medium mb-6">Send an invitation link to add a new user to NDIS FlowOS.</p>
        
        <div className="space-y-4">
          <input type="email" placeholder="name@organisation.com.au" className="w-full px-4 py-3 rounded-xl border border-slate-300 text-slate-800 font-medium focus:border-indigo-500 focus:ring-0 transition-colors" />
          
          <div className="relative">
            <select className="w-full px-4 py-3 rounded-xl border border-slate-300 text-slate-800 font-medium focus:border-indigo-500 focus:ring-0 transition-colors appearance-none bg-white">
              <option>Support Worker</option>
              <option>Provider Admin</option>
              <option>Participant</option>
            </select>
            <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
              <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
            </div>
          </div>
          
          <button className="w-full flex items-center justify-center gap-2 bg-[#0066FF] hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-sm active:scale-95">
            <div className="flex -space-x-1"><User className="w-4 h-4 shrink-0" /><span className="text-[10px]">+</span></div>
            Send Invite
          </button>
        </div>
      </div>
      
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <h2 className="text-lg font-bold text-slate-900">Team Members</h2>
          <span className="bg-blue-100 text-blue-700 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1"><div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div> 7 USERS</span>
        </div>
        
        <div className="divide-y-2 divide-slate-100">
          <div className="grid grid-cols-2 p-4 px-6 text-sm font-semibold text-slate-500">
            <div>Name</div>
            <div>Role</div>
          </div>
          
          <div className="grid grid-cols-2 items-center p-4 px-6">
            <div className="flex flex-col gap-1">
              <span className="font-semibold text-slate-900">B b.</span>
              <span className="text-sm text-slate-500">Business Admin</span>
            </div>
            <div>
              <span className="bg-amber-100 border border-amber-200 text-amber-700 text-xs font-bold px-3 py-1 rounded-full inline-block">Admin (Business Admin)</span>
            </div>
          </div>
          
          <div className="grid grid-cols-2 items-center p-4 px-6">
            <div className="flex flex-col gap-1">
               <span className="font-semibold text-slate-900">L l..</span>
               <span className="text-sm text-slate-500">User</span>
            </div>
            <div>
              <span className="bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold px-3 py-1 rounded-full inline-block">User</span>
            </div>
          </div>

          <div className="grid grid-cols-2 items-center p-4 px-6">
            <div className="flex flex-col gap-1">
               <span className="font-semibold text-slate-900">L l..</span>
               <span className="text-sm text-slate-500">User</span>
            </div>
            <div>
              <span className="bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold px-3 py-1 rounded-full inline-block">User</span>
            </div>
          </div>

         <div className="grid grid-cols-2 items-center p-4 px-6">
            <div className="flex flex-col gap-1">
               <span className="font-semibold text-slate-900">I l..</span>
               <span className="text-sm text-slate-500">User</span>
            </div>
            <div>
              <span className="bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold px-3 py-1 rounded-full inline-block">User</span>
            </div>
          </div>

          <div className="grid grid-cols-2 items-center p-4 px-6">
            <div className="flex flex-col gap-1">
              <span className="font-semibold text-slate-900">N n..</span>
              <span className="text-sm text-slate-500">Business Admin</span>
            </div>
            <div>
              <span className="bg-amber-100 border border-amber-200 text-amber-700 text-xs font-bold px-3 py-1 rounded-full inline-block">Admin (Business Admin)</span>
            </div>
          </div>
          <div className="grid grid-cols-2 items-center p-4 px-6">
            <div className="flex flex-col gap-1">
              <span className="font-semibold text-slate-900">l p..</span>
              <span className="text-sm text-slate-500">Business Admin</span>
            </div>
            <div>
              <span className="bg-amber-100 border border-amber-200 text-amber-700 text-xs font-bold px-3 py-1 rounded-full inline-block">Admin (Business Admin)</span>
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
}

function NotificationsTab() {
  return (
    <div className="bg-white rounded-3xl border-2 border-slate-200 p-6 sm:p-8 shadow-sm">
      <h2 className="text-xl font-bold text-slate-900 mb-6">Notification Preferences</h2>
      
      <div className="space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h4 className="font-bold text-slate-900">Booking Updates</h4>
            <p className="text-sm text-slate-500 font-medium">Notify me when bookings are created or changed</p>
          </div>
          <Toggle checked={true} />
        </div>
        
        <div className="flex items-start justify-between gap-4">
          <div>
            <h4 className="font-bold text-slate-900">Timesheet Submissions</h4>
            <p className="text-sm text-slate-500 font-medium">Notify me when timesheets are submitted for review</p>
          </div>
          <Toggle checked={true} />
        </div>
        
        <div className="flex items-start justify-between gap-4">
          <div>
            <h4 className="font-bold text-slate-900">Incident Reports</h4>
            <p className="text-sm text-slate-500 font-medium">Notify me when new incidents are reported</p>
          </div>
          <Toggle checked={true} />
        </div>
      </div>
    </div>
  );
}

function SecurityTab() {
  const user = auth.currentUser;
  return (
    <div className="space-y-4">
      <div className="bg-slate-100 rounded-3xl p-6 border-2 border-slate-200">
        <h3 className="font-bold text-lg text-slate-900 mb-2">Authentication</h3>
        <p className="text-slate-600 font-medium">Your account security is managed by the Base44 platform. Password changes and two-factor authentication are handled via your account settings.</p>
      </div>
      
      <div className="bg-slate-100 rounded-3xl p-6 border-2 border-slate-200">
        <h3 className="font-bold text-lg text-slate-900 mb-2">Session Management</h3>
        <p className="text-slate-600 font-medium">You are currently logged in as {user?.email || 'pilotaiviper25@gmail.com'}.</p>
      </div>
      
      <div className="bg-slate-50 rounded-3xl p-6 border-2 border-indigo-100 shadow-sm flex items-center justify-between gap-4 flex-wrap">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Lock className="w-4 h-4 text-slate-400" />
            <h3 className="font-bold text-lg text-slate-900">Role-Based Access Control</h3>
          </div>
          <p className="text-slate-600 font-medium max-w-sm">Define what regular users can view or edit across the platform.</p>
        </div>
        <button className="px-5 py-2.5 bg-white border-2 border-slate-200 text-slate-800 font-bold rounded-xl hover:bg-slate-50 transition-colors shadow-sm whitespace-nowrap">
          Manage Permissions
        </button>
      </div>
    </div>
  );
}

function BillingTab() {
  return (
    <div>
      <h2 className="text-2xl font-bold text-slate-900 mb-6">Billing & Subscription</h2>
      <div className="bg-white rounded-3xl border-2 border-slate-200 border-dashed p-10 flex flex-col items-center justify-center text-center">
        <div className="w-16 h-16 bg-blue-50 text-blue-400 rounded-2xl flex items-center justify-center mb-4">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
        </div>
        <h3 className="text-2xl font-bold text-slate-900 mb-2">No Active Subscription</h3>
        <p className="text-slate-500 font-medium text-lg mb-8 max-w-sm">Start your 14-day free trial to unlock all features.</p>
        <button className="bg-[#0066FF] hover:bg-blue-700 text-white font-bold px-8 py-3.5 rounded-xl shadow-sm transition-all active:scale-95 text-lg">
          View Plans
        </button>
      </div>
    </div>
  );
}

function ApiIntegrationsTab() {
  return (
    <div className="bg-white rounded-3xl border-2 border-slate-200 p-6 sm:p-8 shadow-sm">
      <h2 className="text-xl font-bold text-slate-900 mb-2">API Keys & Integrations</h2>
      <p className="text-slate-500 font-medium mb-8">Add your API keys and integration details. Keys are encrypted.</p>
      
      <div className="space-y-6">
        <div className="space-y-1.5">
          <label className="text-sm font-semibold text-slate-900">Stripe API Key</label>
          <input type="password" defaultValue="•••••••••••••••••••••••••••••••••" className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 text-slate-800 font-mono tracking-wider focus:border-indigo-500 focus:ring-0 transition-colors" />
          <p className="text-sm text-slate-500 mt-1 font-medium">Stripe secret key</p>
        </div>
        
        <div className="space-y-1.5">
          <label className="text-sm font-semibold text-slate-900">Custom API URL</label>
          <input type="url" placeholder="https://api.example.com" className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 text-slate-800 font-medium focus:border-indigo-500 focus:ring-0 transition-colors" />
          <p className="text-sm text-slate-500 mt-1 font-medium">Base URL for integrations</p>
        </div>
        
        <div className="space-y-1.5">
          <label className="text-sm font-semibold text-slate-900">Custom API Key</label>
          <input type="text" placeholder="Enter API key" className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 text-slate-800 font-medium focus:border-indigo-500 focus:ring-0 transition-colors" />
          <p className="text-sm text-slate-500 mt-1 font-medium">API key for custom integrations</p>
        </div>
        
        <div className="pt-2">
          <button className="flex items-center gap-2 bg-[#0066FF] hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-sm active:scale-95 w-full sm:w-auto justify-center">
            <Save className="w-4 h-4 shrink-0" />
            Save API Keys
          </button>
        </div>
      </div>
    </div>
  );
}

function RoleEditorTab() {
  const users = [
    { name: "b. h", full: "B", role: "Admin (Business Admin)" },
    { name: "l..", full: "L", role: "User" },
    { name: "l..", full: "L", role: "User" },
    { name: "l..", full: "I", role: "User" },
    { name: "n..", full: "N", role: "Admin (Business Admin)" },
    { name: "p..", full: "P", role: "Admin (Business Admin)" },
  ];

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
      <div className="p-6 sm:p-8 bg-orange-50/50 border-b border-slate-100 flex flex-col gap-2">
        <div className="flex items-center gap-2 text-warning-600 text-orange-600">
          <Crown className="w-5 h-5 font-bold" />
          <h2 className="text-xl font-bold text-slate-900">Role Editor</h2>
        </div>
        <p className="text-slate-600 font-medium">Manually assign roles to any user. Changes take effect on their next login.</p>
      </div>

      <div className="divide-y-2 divide-slate-100">
        {users.map((u, i) => (
          <div key={i} className="flex items-center justify-between p-4 px-6 sm:px-8 hover:bg-slate-50 transition-colors group">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center shrink-0">
                {u.full}
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-slate-900">{u.name}</span>
                <span className="text-sm font-medium text-slate-500">{u.role}</span>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="relative">
                <select className="pl-9 pr-8 py-2 rounded-xl border border-slate-300 text-slate-800 font-medium text-sm focus:border-indigo-500 focus:ring-0 transition-colors appearance-none bg-white">
                  <option selected={u.role.includes('Admin')}>Admin (Business Admin)</option>
                  <option selected={u.role === 'User'}>User</option>
                </select>
                <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                  {u.role.includes('Admin') ? <Key className="w-4 h-4 text-amber-500" /> : <User className="w-4 h-4 text-blue-500" />}
                </div>
                <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
                  <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                </div>
              </div>
              <button className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Toggle({ checked, onChange }: { checked?: boolean, onChange?: () => void }) {
  const [isOn, setIsOn] = useState(checked || false);
  
  const handleClick = () => {
    setIsOn(!isOn);
    if (onChange) onChange();
  };
  
  return (
    <button 
      onClick={handleClick}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus:outline-none",
        isOn ? "bg-[#0066FF]" : "bg-slate-300"
      )}
    >
      <span className={cn(
        "inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform duration-200",
        isOn ? "translate-x-5" : "translate-x-0.5"
      )} />
    </button>
  );
}
