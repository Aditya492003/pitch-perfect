import React, { createContext, useContext, useState, useEffect } from 'react';
import { type User, type UserRole } from '../lib/data';
import { useUser, useClerk } from '@clerk/clerk-react';

interface AuthContextType {
    user: User | null;
    login: (email: string, role: UserRole) => void;
    logout: () => void;
    isAuthenticated: boolean;
    isPlayer: boolean;
    isOwner: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const { user: clerkUser, isSignedIn, isLoaded } = useUser();
    const { signOut } = useClerk();

    const [user, setUser] = useState<User | null>(null);

    useEffect(() => {
        if (isSignedIn && clerkUser) {
            // Map Clerk user to our app's defined User structure
            const role = (clerkUser.publicMetadata?.role as UserRole) || 'player';
            setUser({
                id: clerkUser.id,
                name: clerkUser.fullName || clerkUser.username || clerkUser.firstName || 'Player',
                email: clerkUser.primaryEmailAddress?.emailAddress || '',
                role: role,
                avatar: clerkUser.imageUrl,
            });
        } else if (isLoaded && !isSignedIn) {
            setUser(null);
        }
    }, [isSignedIn, clerkUser, isLoaded]);

    const login = (_email: string, _role: UserRole) => {
        // This is now handled by Clerk's UI out of the box.
    };

    const logout = () => {
        signOut();
    };

    const isPlayer = user?.role === 'player';
    const isOwner = user?.role === 'owner';

    return (
        <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!isSignedIn, isPlayer, isOwner }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
