import { signOut, User } from "firebase/auth";
import { auth } from "../../firebase";
import { Bell, User as UserIcon, Search, Menu, X, Diamond, Rocket } from "lucide-react";
import { useState, FormEvent } from "react";
import { Link } from "react-router-dom";
import { performAISearch } from "../../services/searchService";
import { auditLogger } from "../../services/auditLogger";

export function Header({ user, toggleSidebar }: { user: User | null, toggleSidebar: () => void }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);

  const handleSearch = async (e: FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    const tenantId = 'default-tenant';
    try {
      const results = await performAISearch(searchQuery, tenantId);
      setSearchResults(results);
      auditLogger.log(tenantId, user?.uid || 'anonymous', 'SEARCH', 'SEARCH_QUERY', { query: searchQuery });
    } catch (error) {
      console.error('Search failed:', error);
    }
  };

  return (
    <header className="bg-slate-950 border-b border-slate-800 sticky top-0 z-10">
      <div className="flex items-center justify-between px-6 py-3">
        <div className="flex items-center gap-3">
          <button onClick={toggleSidebar} className="md:hidden p-2 hover:bg-slate-800 rounded-lg">
            <Menu className="w-5 h-5 text-slate-400" />
          </button>
          <div className="hidden sm:flex items-center gap-2 bg-slate-900 rounded-lg p-1">
            <Link to="/" className="px-3 py-1 text-sm font-medium bg-slate-800 text-white rounded-md shadow-sm hover:bg-slate-700 transition-colors">Dashboard</Link>
            <span className="px-3 py-1 text-sm font-medium text-slate-400">Preview</span>
          </div>
        </div>
        
        <div className="flex-1 max-w-md mx-2 sm:mx-4">
          <form onSubmit={handleSearch} className="relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search across platform..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 text-slate-900 text-sm rounded-lg pl-10 pr-4 py-2 border border-slate-200 focus:outline-none focus:border-slate-400 focus:bg-white transition-colors"
            />
          </form>
          {searchResults.length > 0 && (
            <div className="absolute top-full mt-2 w-full bg-slate-800 rounded-lg shadow-lg border border-slate-700 p-2 z-20">
              {searchResults.map((result, i) => (
                <div key={i} className="p-2 text-sm text-slate-300 hover:bg-slate-700 rounded cursor-pointer">
                  {result.title || result.text}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1 sm:gap-3">
          <button className="hidden sm:block p-2 hover:bg-slate-800 rounded-lg text-amber-400">
            <Diamond className="w-5 h-5" />
          </button>
          <button className="hidden sm:block p-2 hover:bg-slate-800 rounded-lg text-white">
            <Rocket className="w-5 h-5" />
          </button>
          <button className="p-2 hover:bg-slate-800 rounded-lg">
            <Bell className="w-5 h-5 text-slate-400" />
          </button>
          <Link to="/profile" className="w-8 h-8 bg-slate-800 hover:bg-slate-700 transition-colors rounded-lg flex items-center justify-center text-white font-semibold shrink-0 cursor-pointer">
            <UserIcon className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </header>
  );
}
