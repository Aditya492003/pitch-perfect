import { useUser } from '@clerk/clerk-react';
import { Navigate, useLocation } from 'react-router-dom';

export function RoleGuard({ children, allowedRole }: { children: React.ReactNode, allowedRole?: 'player' | 'owner' | 'manager' }) {
    const { user, isLoaded, isSignedIn } = useUser();
    const location = useLocation();

    if (!isLoaded) return <div className="flex items-center justify-center p-20 animate-pulse text-gray-500">Loading...</div>;

    if (!isSignedIn) return <Navigate to="/login" state={{ from: location }} replace />;

    const role = user.publicMetadata?.role as string;

    if (!role) {
        return <Navigate to="/onboarding" replace />;
    }

    if (allowedRole && role !== allowedRole) {
        if (role === 'owner') return <Navigate to="/owner/dashboard" replace />;
        if (role === 'manager') return <Navigate to="/manager/dashboard" replace />;
        return <Navigate to="/player/dashboard" replace />;
    }

    return <>{children}</>;
}
