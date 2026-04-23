/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Routes, Route, Link, useNavigate, useOutletContext, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { dbService } from './services/db';
import { Layout } from './components/layout/Layout';
import { Tasks } from './pages/Tasks';
import { Participants } from './pages/Participants';
import { ParticipantsAdd } from './pages/ParticipantsAdd';
import { ParticipantDetails } from './pages/ParticipantDetails';
import { Compliance } from './pages/Compliance';
import { AIAgents } from './pages/AIAgents';
import { Profile } from './pages/Profile';
import { Rostering } from './pages/Rostering';
import { Invoices } from './pages/Invoices';
import { Reports } from './pages/Reports';
import { WelcomeWidget } from './components/dashboard/WelcomeWidget';
import { QuickActionsWidget } from './components/dashboard/QuickActionsWidget';
import { AdminChecklistWidget } from './components/dashboard/AdminChecklistWidget';
import { TasksWidget } from './components/dashboard/TasksWidget';
import { VoiceNotes } from './pages/VoiceNotes';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { cn } from '@/lib/utils';

import { LearningPortal } from './pages/LearningPortal';
import { Settings } from './pages/Settings';
import { SuperAdmin } from './pages/SuperAdmin';
import { ProviderWorkspace } from './pages/ProviderWorkspace';
import { Agreements } from './pages/Agreements';
import { Incidents } from './pages/Incidents';
import { Complaints } from './pages/Complaints';
import { ComplianceHub } from './pages/ComplianceHub';
import { StaffManagement } from './pages/StaffManagement';
import { Billing } from './pages/Billing';
import { Messages } from './pages/Messages';
import { Automations } from './pages/Automations';
import { AuditLog } from './pages/AuditLog';
import { LocalServices } from './pages/LocalServices';
import { Documents } from './pages/Documents';
import { Certifications } from './pages/Certifications';
import { ProviderRegister } from './pages/ProviderRegister';
import { IntakeWizard } from './pages/IntakeWizard';

import { Budgets } from './pages/Budgets';
import { Payroll } from './pages/Payroll';
import { PayrollExport } from './pages/PayrollExport';
import { Reconciliation } from './pages/Reconciliation';
import { Spending } from './pages/Spending';
import { Subscription } from './pages/Subscription';
import { ParticipantPortal } from './pages/ParticipantPortal';
import { Onboarding } from './pages/Onboarding';

export default function App() {
  const [user, setUser] = useState<any | null>({
    uid: 'mock-user-123',
    displayName: 'Mock Provider',
    email: 'admin@example.com'
  });
  const [userProfile, setUserProfile] = useState<any | null>({
    role: 'PROVIDER_ADMIN',
    onboarded: true
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Firebase Disabled - Reverted to local mock
  }, []);

  if (loading) return <div className="flex items-center justify-center h-screen bg-slate-50"><div className="animate-spin w-8 h-8 mx-auto border-4 border-indigo-500 border-t-transparent rounded-full" /></div>;

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login user={user} userProfile={userProfile} />} />
        <Route path="/onboarding" element={<Onboarding user={user} />} />
        <Route element={<ProtectedRoute user={user} userProfile={userProfile} />}>
          <Route path="/" element={<Layout user={user}><Dashboard /></Layout>} />
          <Route path="/participants" element={<Layout user={user}><Participants /></Layout>} />
          <Route path="/participants/add" element={<Layout user={user}><ParticipantsAdd /></Layout>} />
          <Route path="/participants/:id" element={<Layout user={user}><ParticipantDetails /></Layout>} />
          <Route path="/participant-portal" element={<Layout user={user}><ParticipantPortal /></Layout>} />
          <Route path="/tasks" element={<Layout user={user}><Tasks /></Layout>} />
          <Route path="/compliance" element={<Layout user={user}><Compliance /></Layout>} />
          <Route path="/ai-agents" element={<Layout user={user}><AIAgents /></Layout>} />
          <Route path="/profile" element={<Layout user={user}><Profile /></Layout>} />
          <Route path="/rostering" element={<Layout user={user}><Rostering /></Layout>} />
          <Route path="/timesheets" element={<Layout user={user}><div className="p-6">Timesheets Page</div></Layout>} />
          <Route path="/invoices" element={<Layout user={user}><Invoices /></Layout>} />
          <Route path="/budgets" element={<Layout user={user}><Budgets /></Layout>} />
          <Route path="/approvals" element={<Layout user={user}><div className="p-6">Approvals Page</div></Layout>} />
          <Route path="/documents" element={<Layout user={user}><Documents /></Layout>} />
          <Route path="/reports" element={<Layout user={user}><Reports /></Layout>} />
          <Route path="/inbox" element={<Layout user={user}><div className="p-6">Inbox Page</div></Layout>} />
          <Route path="/goals" element={<Layout user={user}><div className="p-6">Goals Page</div></Layout>} />
          <Route path="/matcher" element={<Layout user={user}><div className="p-6">Matcher Page</div></Layout>} />
          <Route path="/interpreter" element={<Layout user={user}><div className="p-6">Interpreter Page</div></Layout>} />
          <Route path="/budget" element={<Layout user={user}><div className="p-6">Budget Page</div></Layout>} />
          <Route path="/reports/ai" element={<Layout user={user}><div className="p-6">AI Reports Page</div></Layout>} />
          <Route path="/notes" element={<Layout user={user}><div className="p-6">Notes Page</div></Layout>} />
          <Route path="/schedule" element={<Layout user={user}><div className="p-6">Schedule Page</div></Layout>} />
          <Route path="/agreements" element={<Layout user={user}><Agreements /></Layout>} />
          <Route path="/smart-roster" element={<Layout user={user}><div className="p-6">Smart Roster Page</div></Layout>} />
          <Route path="/swaps" element={<Layout user={user}><div className="p-6">Swaps Page</div></Layout>} />
          <Route path="/scheduler" element={<Layout user={user}><div className="p-6">Scheduler Page</div></Layout>} />
          <Route path="/payroll" element={<Layout user={user}><Payroll /></Layout>} />
          <Route path="/payroll-export" element={<Layout user={user}><PayrollExport /></Layout>} />
          <Route path="/billing" element={<Layout user={user}><Billing /></Layout>} />
          <Route path="/reconciliation" element={<Layout user={user}><Reconciliation /></Layout>} />
          <Route path="/spending" element={<Layout user={user}><Spending /></Layout>} />
          <Route path="/compliance/monitor" element={<Layout user={user}><ComplianceHub /></Layout>} />
          <Route path="/compliance/health" element={<Layout user={user}><ComplianceHub /></Layout>} />
          <Route path="/compliance/incidents" element={<Layout user={user}><Incidents /></Layout>} />
          <Route path="/compliance/complaints" element={<Layout user={user}><Complaints /></Layout>} />
          <Route path="/certifications" element={<Layout user={user}><Certifications /></Layout>} />
          <Route path="/provider-register" element={<Layout user={user}><ProviderRegister /></Layout>} />
          <Route path="/intake-wizard" element={<Layout user={user}><IntakeWizard /></Layout>} />
          <Route path="/staff" element={<Layout user={user}><StaffManagement /></Layout>} />
          <Route path="/messages" element={<Layout user={user}><Messages /></Layout>} />
          <Route path="/local-services" element={<Layout user={user}><LocalServices /></Layout>} />
          <Route path="/automations" element={<Layout user={user}><Automations /></Layout>} />
          <Route path="/audit-log" element={<Layout user={user}><AuditLog /></Layout>} />
          <Route path="/voice-notes" element={<Layout user={user}><VoiceNotes /></Layout>} />
          <Route path="/learning-portal" element={<Layout user={user}><LearningPortal /></Layout>} />
          <Route path="/provider-workspace" element={<Layout user={user}><ProviderWorkspace /></Layout>} />
          <Route path="/settings" element={<Layout user={user}><Settings /></Layout>} />
          <Route path="/super-admin" element={<Layout user={user}><SuperAdmin /></Layout>} />
          <Route path="/subscription" element={<Layout user={user}><Subscription /></Layout>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

function Dashboard() {
  const context = useOutletContext<{ userProfile?: any }>();
  const role = context?.userProfile?.role || '';

  if (role === 'PARTICIPANT') {
    return <Navigate to="/participant-portal" replace />;
  }

  if (role === 'SUPPORT_WORKER') {
    return <Navigate to="/schedule" replace />;
  }

  const tabs = [
    { name: "Participants", path: "/participants" },
    { name: "Rostering", path: "/rostering" },
    { name: "Timesheets", path: "/timesheets" },
    { name: "Invoices", path: "/invoices", warning: true },
    { name: "Budgets", path: "/budgets" },
    { name: "Approvals", path: "/approvals", warning: true },
    { name: "Documents", path: "/documents" },
    { name: "Reports", path: "/reports" },
  ];

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-4 sm:space-y-6 bg-slate-200 min-h-screen">
      {/* Main Container Card */}
      <div className="bg-slate-100 rounded-2xl sm:rounded-3xl p-4 sm:p-8 border-2 border-slate-300 shadow-lg">
        <div className="mb-6 sm:mb-8 relative">
          <div className="absolute inset-x-0 top-1/2 h-px bg-slate-300 -z-0" />
          <h1 className="relative inline-block bg-slate-100 pr-4 text-2xl sm:text-4xl font-extrabold text-slate-950 tracking-tight drop-shadow-[0_2px_2px_rgba(0,0,0,0.1)]">
            Dashboard
            <span className="absolute -bottom-2 left-0 w-full h-1 bg-primary rounded-full" />
          </h1>
        </div>
        
        {/* Floating Tabs Container */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          {tabs.map((tab) => (
            <Link
              key={tab.name}
              to={tab.path}
              className={cn(
                "relative flex items-center justify-center p-4 sm:p-6 rounded-2xl transition-all duration-200 border-2 text-center",
                "bg-white text-slate-700 hover:bg-slate-50 hover:scale-105",
                tab.warning 
                  ? "border-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.1)]" 
                  : "border-slate-200"
              )}
            >
              <span className="font-semibold text-sm sm:text-lg">{tab.name}</span>
              {tab.warning && (
                <span className="absolute top-2 right-2 w-3 h-3 bg-amber-500 rounded-full animate-pulse" />
              )}
            </Link>
          ))}
        </div>
      </div>

      {/* Tables Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        <div className="lg:col-span-3 bg-slate-100 rounded-2xl sm:rounded-3xl p-4 sm:p-8 border-2 border-slate-300 shadow-md">
          <h2 className="text-xl font-bold text-slate-900 mb-6">Recent Activity</h2>
          <div className="bg-white p-4 rounded-2xl border-2 border-slate-200 text-slate-500">Table placeholder...</div>
        </div>
      </div>

      {/* Guides and Resources Section */}
      <div className="bg-slate-100 rounded-2xl sm:rounded-3xl p-4 sm:p-8 border-2 border-slate-300 shadow-md">
        <h2 className="text-lg sm:text-xl font-bold text-slate-900 mb-4 sm:mb-6">Guides and resources</h2>
        <ul className="space-y-3 sm:space-y-4 bg-white p-4 sm:p-6 rounded-2xl border-2 border-slate-200">
          {[
            { name: "1 - Code of Conduct", url: "https://www.ndiscommission.gov.au/providers/ndis-code-conduct" },
            { name: "2 - Overview of the Code of Conduct – video", url: "https://www.youtube.com/watch?v=k_950x5QG-o" },
            { name: "3 - Who needs to follow the Code of Conduct?", url: "https://www.ndiscommission.gov.au/providers/ndis-code-conduct" },
            { name: "4 - Fair pricing", url: "https://www.ndis.gov.au/providers/pricing-arrangements" },
            { name: "5 - Resources to help you meet the Code of Conduct", url: "https://www.ndiscommission.gov.au/providers/resources-help-you-meet-ndis-code-conduct" },
            { name: "6 - Concerns about providers or workers", url: "https://www.ndiscommission.gov.au/about/complaints" },
          ].map((item) => (
            <li key={item.name}>
              <a 
                href={item.url} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="text-primary hover:underline font-medium"
              >
                {item.name}
              </a>
            </li>
          ))}
        </ul>
      </div>

      {/* NDIS Resources Section */}
      <div className="bg-slate-100 rounded-2xl sm:rounded-3xl p-4 sm:p-8 border-2 border-slate-300 shadow-md">
        <h2 className="text-lg sm:text-xl font-bold text-slate-900 mb-4 sm:mb-6">NDIS Resources</h2>
        <ul className="space-y-3 sm:space-y-4 bg-white p-4 sm:p-6 rounded-2xl border-2 border-slate-200">
          {[
            { name: "NDIS Registration", url: "https://www.ndis.gov.au/providers/becoming-ndis-provider" },
            { name: "Provider Finders", url: "https://www.ndis.gov.au/participants/working-providers/find-provider" },
            { name: "Official NDIS Practice Standards", url: "https://www.ndiscommission.gov.au/providers/ndis-practice-standards" },
          ].map((item) => (
            <li key={item.name}>
              <a 
                href={item.url} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="text-primary hover:underline font-medium"
              >
                {item.name}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Login({ user, userProfile }: { user: any | null, userProfile?: any }) {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      navigate('/');
    }
  }, [user, navigate]);

  const handleLogin = async () => {
    // Revert logic
    window.location.reload();
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen p-6 bg-slate-50">
      <div className="w-full max-w-sm p-8 bg-white rounded-3xl shadow-xl border border-slate-100 flex flex-col items-center text-center">
        <img 
          src="/logo.png" 
          alt="Forge NDIS Logo" 
          className="w-24 h-24 mb-6 rounded-2xl object-cover shadow-sm bg-slate-50"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect fill="%23e2e8f0" width="100" height="100"/><text fill="%2364748b" font-family="sans-serif" font-size="20" x="20" y="55">Logo</text></svg>';
          }}
        />
        <h1 className="text-2xl font-extrabold text-slate-950 mb-2">NDIS FlowOS</h1>
        <p className="text-slate-500 mb-8 font-medium">Sign in to manage your operations</p>
        
        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded-lg border border-red-200 whitespace-pre-wrap text-left">
            {error}
          </div>
        )}

        <button
          onClick={handleLogin}
          className="w-full py-3.5 px-4 bg-indigo-600 text-white font-bold rounded-xl transition duration-200 hover:bg-indigo-700 shadow-sm shadow-indigo-200 active:scale-[0.98]"
        >
          Sign in with Google
        </button>
      </div>
    </div>
  );
}
