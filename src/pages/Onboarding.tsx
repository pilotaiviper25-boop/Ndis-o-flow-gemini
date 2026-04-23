import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User } from 'firebase/auth';
import { dbService } from '../services/db';
import { ShieldAlert, Briefcase, User as UserIcon, Building2, ChevronRight, Loader2, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Onboarding({ user }: { user: User | null }) {
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    // If no user, they shouldn't be here
    if (!user) {
      navigate('/login');
      return;
    }

    const checkExistingRole = async () => {
      const userData: any = await dbService.getGlobal('users', user.uid);
      if (userData?.role) {
        // Already onboarded
        navigate('/');
      } else {
        setChecking(false);
      }
    };
    
    checkExistingRole();
  }, [user, navigate]);

  const handleCompleteOnboarding = async () => {
    if (!selectedRole || !user) return;
    setIsSubmitting(true);
    
    try {
      // Save global user role
      await dbService.setGlobal('users', user.uid, {
        email: user.email,
        displayName: user.displayName,
        role: selectedRole,
        onboardedAt: new Date().toISOString()
      });

      // Navigate to main app
      navigate('/');
    } catch (err) {
      console.error('Failed to complete onboarding:', err);
      alert('There was a problem finalizing your account. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (checking) {
    return <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
    </div>;
  }

  const roles = [
    {
      id: 'PROVIDER_ADMIN',
      title: 'NDIS Provider Admin',
      description: 'Manage a provider business, staff, compliance, billing, and participant intake.',
      icon: Building2,
      color: 'text-indigo-500',
      bgHover: 'hover:border-indigo-300 hover:bg-indigo-50',
      activeBg: 'border-indigo-500 bg-indigo-50/50 ring-2 ring-indigo-500'
    },
    {
      id: 'SUPPORT_WORKER',
      title: 'Social / Support Worker',
      description: 'A frontline worker delivering NDIS services, logging voice notes, and shifts.',
      icon: Briefcase,
      color: 'text-emerald-500',
      bgHover: 'hover:border-emerald-300 hover:bg-emerald-50',
      activeBg: 'border-emerald-500 bg-emerald-50/50 ring-2 ring-emerald-500'
    },
    {
      id: 'PARTICIPANT',
      title: 'NDIS Participant',
      description: 'A client tracking life goals, upcoming services, and viewing plan budgets.',
      icon: UserIcon,
      color: 'text-blue-500',
      bgHover: 'hover:border-blue-300 hover:bg-blue-50',
      activeBg: 'border-blue-500 bg-blue-50/50 ring-2 ring-blue-500'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8 flex flex-col justify-center items-center">
      <div className="w-full max-w-4xl space-y-8">
        <div className="text-center">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
            Welcome to Forge NDIS Platform
          </h2>
          <p className="text-lg text-slate-500 font-medium max-w-2xl mx-auto">
            To set up your workspace and customize your experience, please tell us how you will be using the application.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 mt-10">
          {roles.map((role) => (
            <div
              key={role.id}
              onClick={() => setSelectedRole(role.id)}
              className={cn(
                "relative flex items-start p-6 rounded-3xl border-2 cursor-pointer transition-all duration-200",
                "bg-white border-slate-200 shadow-sm",
                role.bgHover,
                selectedRole === role.id ? role.activeBg : ""
              )}
            >
              <div className={cn("p-4 rounded-2xl", `bg-${role.color.split('-')[1]}-100/50`)}>
                <role.icon className={cn("w-8 h-8", role.color)} />
              </div>
              <div className="ml-5">
                <h3 className="text-xl font-bold text-slate-900">{role.title}</h3>
                <p className="mt-2 text-slate-500 font-medium leading-relaxed">
                  {role.description}
                </p>
              </div>
              
              {selectedRole === role.id && (
                <div className={cn("absolute top-6 right-6", role.color)}>
                  <ChevronRight className="w-6 h-6" />
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="flex flex-col items-center pt-8 border-t border-slate-200 mt-8">
          <div className="flex items-center gap-2 text-slate-500 mb-6 bg-slate-100 px-4 py-2 rounded-xl text-sm font-medium">
            <Info className="w-4 h-4" />
            Your dashboard will be customized based on your selection.
          </div>
          <button
            onClick={handleCompleteOnboarding}
            disabled={!selectedRole || isSubmitting}
            className="px-10 py-4 bg-slate-900 text-white font-bold text-lg rounded-2xl hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-900 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg active:scale-95 flex items-center gap-3"
          >
            {isSubmitting && <Loader2 className="w-5 h-5 animate-spin" />}
            Continue to Workspace
          </button>
        </div>
      </div>
    </div>
  );
}
