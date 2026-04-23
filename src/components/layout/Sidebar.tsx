import { cn } from "@/lib/utils";
import { Users, Calendar, FileText, DollarSign, CheckCircle2, FileArchive, BarChart3, Settings, LayoutDashboard, ShieldCheck, User as UserIcon, Inbox, Target, Sparkles, BookOpen, BrainCircuit, Mic, LogOut, Briefcase, FileCheck, ClipboardList, TrendingUp, AlertTriangle, Search, X, ShieldAlert, Moon, Sun, MapPin } from "lucide-react";
import { Link, useLocation, useOutletContext } from "react-router-dom";
import { User, signOut } from "firebase/auth";
import { auth } from "../../firebase";
import { useState, FormEvent, useEffect } from "react";
import { performAISearch } from "../../services/searchService";
import { auditLogger } from "../../services/auditLogger";

const navSections = [
  {
    title: "Main",
    roles: ['SUPER_ADMIN', 'PROVIDER_ADMIN'],
    items: [
      { name: "Dashboard", path: "/", icon: LayoutDashboard },
    ],
  },
  {
    title: "Participant Home",
    roles: ['PARTICIPANT'],
    items: [
      { name: "My Portal", path: "/participant-portal", icon: UserIcon },
      { name: "My Goals", path: "/goals", icon: Target },
      { name: "Messages", path: "/messages", icon: Inbox },
    ],
  },
  {
    title: "Worker Home",
    roles: ['SUPPORT_WORKER'],
    items: [
      { name: "My Schedule", path: "/schedule", icon: Calendar },
      { name: "Voice Notes", path: "/voice-notes", icon: Mic },
      { name: "Timesheets", path: "/timesheets", icon: FileCheck },
      { name: "Shift Swaps", path: "/swaps", icon: Briefcase },
      { name: "Messages", path: "/messages", icon: Inbox },
    ],
  },
  {
    title: "Provider Admin",
    roles: ['SUPER_ADMIN', 'PROVIDER_ADMIN'],
    items: [
      { name: "Admin Workspace", path: "/provider-workspace", icon: LayoutDashboard },
      { name: "Provider Register", path: "/provider-register", icon: ClipboardList },
    ],
  },
  {
    title: "Coordination",
    roles: ['SUPER_ADMIN', 'PROVIDER_ADMIN'],
    items: [
      { name: "Participant Portal", path: "/participant-portal", icon: UserIcon },
      { name: "All Participants", path: "/participants", icon: Users },
      { name: "AI Intake Wizard", path: "/intake-wizard", icon: Sparkles },
      { name: "Participant Inbox", path: "/inbox", icon: Inbox },
      { name: "Goal Tracking", path: "/goals", icon: Target },
      { name: "Support Matcher", path: "/matcher", icon: Sparkles },
      { name: "Plan Interpreter", path: "/interpreter", icon: BookOpen },
      { name: "Budget Analytics", path: "/budget", icon: DollarSign },
      { name: "AI Progress Reports", path: "/reports/ai", icon: BrainCircuit },
      { name: "Worker Notes", path: "/notes", icon: FileText },
    ],
  },
  {
    title: "Operations",
    roles: ['SUPER_ADMIN', 'PROVIDER_ADMIN'],
    items: [
      { name: "Staff Management", path: "/staff", icon: Users },
      { name: "Rostering", path: "/rostering", icon: Calendar },
      { name: "Worker Schedule", path: "/schedule", icon: UserIcon },
      { name: "Timesheets", path: "/timesheets", icon: FileCheck },
      { name: "Approvals", path: "/approvals", icon: CheckCircle2 },
      { name: "Agreements", path: "/agreements", icon: FileText },
      { name: "Document Vault", path: "/documents", icon: ShieldCheck },
      { name: "Smart Roster", path: "/smart-roster", icon: Sparkles },
      { name: "Shift Swaps", path: "/swaps", icon: Briefcase },
      { name: "Shift Scheduler", path: "/scheduler", icon: Calendar },
    ],
  },
  {
    title: "Finance",
    roles: ['SUPER_ADMIN', 'PROVIDER_ADMIN'],
    items: [
      { name: "Budgets", path: "/budgets", icon: DollarSign },
      { name: "Invoices", path: "/invoices", icon: FileText },
      { name: "Payroll", path: "/payroll", icon: DollarSign },
      { name: "Payroll Export", path: "/payroll-export", icon: FileText },
      { name: "NDIS Billing", path: "/billing", icon: DollarSign },
      { name: "Reconciliation", path: "/reconciliation", icon: TrendingUp },
      { name: "Spending Report", path: "/spending", icon: BarChart3 },
    ],
  },
  {
    title: "Compliance",
    roles: ['SUPER_ADMIN', 'PROVIDER_ADMIN'],
    items: [
      { name: "Compliance Monitor", path: "/compliance/monitor", icon: ShieldCheck },
      { name: "Compliance Health", path: "/compliance/health", icon: ShieldCheck },
      { name: "Incidents", path: "/compliance/incidents", icon: AlertTriangle },
      { name: "Complaints", path: "/compliance/complaints", icon: AlertTriangle },
      { name: "Certifications", path: "/certifications", icon: FileCheck },
    ],
  },
  {
    title: "Communication & AI",
    roles: ['SUPER_ADMIN', 'PROVIDER_ADMIN'],
    items: [
      { name: "Messages", path: "/messages", icon: Inbox },
      { name: "AI Agents", path: "/ai-agents", icon: BrainCircuit },
      { name: "Voice Memo -> Notes", path: "/voice-notes", icon: Mic },
      { name: "Local Services AI", path: "/local-services", icon: MapPin },
    ],
  },
  {
    title: "Resources",
    roles: ['SUPER_ADMIN', 'PROVIDER_ADMIN', 'SUPPORT_WORKER', 'PARTICIPANT'],
    items: [
      { name: "Learning Portal", path: "/learning-portal", icon: BookOpen },
    ],
  },
  {
    title: "Account",
    roles: ['SUPER_ADMIN', 'PROVIDER_ADMIN', 'SUPPORT_WORKER', 'PARTICIPANT'],
    items: [
      { name: "My Profile", path: "/profile", icon: UserIcon },
    ],
  },
  {
    title: "System",
    roles: ['SUPER_ADMIN', 'PROVIDER_ADMIN'],
    items: [
      { name: "Automations", path: "/automations", icon: Sparkles },
      { name: "Activity Log", path: "/audit-log", icon: FileText },
      { name: "Subscription", path: "/subscription", icon: DollarSign },
      { name: "Settings", path: "/settings", icon: Settings },
      { name: "Super Admin", path: "/super-admin", icon: ShieldAlert },
    ],
  },
];

export function Sidebar({ user, closeSidebar }: { user: User | null, closeSidebar?: () => void }) {
  const location = useLocation();
  const context = useOutletContext<{ userProfile?: any }>() || {};
  const role = context.userProfile?.role || ''; // Default fallback if context misses
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Filter sections by role
  const visibleSections = navSections.filter(section => section.roles.includes(role));

  useEffect(() => {
    const isDark = document.documentElement.classList.contains('dark') || localStorage.getItem('theme') === 'dark';
    setIsDarkMode(isDark);
    if (isDark) {
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = !isDarkMode;
    setIsDarkMode(newTheme);
    if (newTheme) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  const handleSearch = async (e: FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    const tenantId = 'default-tenant'; // Placeholder for actual tenant resolution
    try {
      const results = await performAISearch(searchQuery, tenantId);
      setSearchResults(results);
      auditLogger.log(tenantId, user?.uid || 'anonymous', 'SEARCH', 'SEARCH_QUERY', { query: searchQuery });
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <aside className="h-full flex flex-col bg-slate-950 text-slate-300">
      <div className="p-6 border-b border-slate-800">
        <Link to="/" className="flex items-center gap-3 group" onClick={closeSidebar}>
          <img src="/logo.png" alt="Forge NDIS Logo" className="w-10 h-10 rounded-lg object-cover" onError={(e) => {
            (e.target as HTMLImageElement).src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><rect fill="%231e293b" width="40" height="40"/><text fill="%2364748b" font-family="sans-serif" font-size="20" x="10" y="25">F</text></svg>';
          }} />
          <div>
            <h1 className="text-lg font-bold text-white group-hover:text-cyan-400 transition-colors">NDIS FlowOS</h1>
            <p className="text-xs text-slate-500 uppercase tracking-widest mt-0.5 group-hover:text-slate-400 transition-colors">Operations Platform</p>
          </div>
        </Link>
        
        {/* Search Input */}
        <form onSubmit={handleSearch} className="mt-4 relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="AI Search..."
            className="w-full bg-slate-50 text-slate-900 text-sm rounded-lg pl-9 pr-4 py-2 border border-slate-200 focus:outline-none focus:border-cyan-500 transition"
          />
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
        </form>

        {user && (
          <div className="mt-4 p-3 bg-slate-900 rounded-lg">
            <p className="text-sm font-medium text-white">{user.displayName || 'User'}</p>
            <p className="text-xs text-cyan-400 font-bold">{role.replace('_', ' ')}</p>
          </div>
        )}
      </div>
      
      {/* Search Results */}
      {searchResults.length > 0 && (
        <div className="p-3 border-b border-slate-800 bg-slate-900">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-xs font-semibold text-slate-400 uppercase">Results</h3>
            <button onClick={() => setSearchResults([])}><X className="w-4 h-4 text-slate-500" /></button>
          </div>
          <div className="space-y-1">
            {searchResults.map((res, i) => (
              <div key={i} className="text-sm text-slate-300 py-1 hover:text-white cursor-pointer truncate">
                {res.title || 'Result'}
              </div>
            ))}
          </div>
        </div>
      )}

      <nav className="flex-1 px-3 py-6 space-y-6 overflow-y-auto">
        {visibleSections.map((section) => (
          <div key={section.title}>
            <h2 className="px-4 text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">{section.title}</h2>
            <div className="space-y-1">
              {section.items.map((item) => (
                <Link
                  key={item.name}
                  to={item.path}
                  onClick={closeSidebar}
                  className={cn(
                    "flex items-center gap-3 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                    location.pathname === item.path
                      ? "bg-slate-800 text-white"
                      : "text-slate-400 hover:bg-slate-900 hover:text-white"
                  )}
                >
                  <item.icon className="w-4 h-4" />
                  {item.name}
                </Link>
              ))}
              {section.title === "System" && (
                <button
                  onClick={toggleTheme}
                  className="w-full flex items-center justify-between px-4 py-2 rounded-lg text-sm font-medium text-slate-400 hover:bg-slate-900 hover:text-white transition-all duration-200"
                >
                  <div className="flex items-center gap-3">
                    {isDarkMode ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                    {isDarkMode ? 'Dark Mode' : 'Light Mode'}
                  </div>
                  <div className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${isDarkMode ? 'bg-cyan-500' : 'bg-slate-700'}`}>
                    <span className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${isDarkMode ? 'translate-x-5' : 'translate-x-1'}`} />
                  </div>
                </button>
              )}
            </div>
          </div>
        ))}
      </nav>
      <div className="p-4 border-t border-slate-800">
        <button 
          onClick={() => signOut(auth)}
          className="flex items-center gap-3 px-4 py-2 text-sm font-medium text-slate-400 hover:text-white transition"
        >
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
      </div>
    </aside>
  );
}
