import { Navigate, Outlet } from 'react-router-dom';
import { User } from 'firebase/auth';

interface ProtectedRouteProps {
  user: User | null;
  userProfile: any | null;
  requiredRole?: string;
}

export function ProtectedRoute({ user, userProfile, requiredRole }: ProtectedRouteProps) {
  if (!user) return <Navigate to="/login" replace />;
  
  // Enforce onboarding check
  if (!userProfile || !userProfile.role) {
    return <Navigate to="/onboarding" replace />;
  }
  
  if (requiredRole && userProfile.role !== requiredRole && userProfile.role !== 'SUPER_ADMIN') {
    return <Navigate to="/" replace />; // Fallback to safe area if role mismatched
  }
  
  return <Outlet context={{ userProfile }} />;
}
