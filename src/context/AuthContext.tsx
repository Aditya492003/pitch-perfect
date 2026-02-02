import React, { createContext, useContext, useState, useEffect } from 'react';
import { MOCK_USERS, type User, type UserRole } from '../lib/data';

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
    const [user, setUser] = useState<User | null>(null);

    useEffect(() => {
        // Check local storage for persisted session
        const storedUser = localStorage.getItem('pitch_perfect_user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
    }, []);

    const login = (email: string, role: UserRole) => {
        // In a real app, we'd verify credentials.
        // Here we just find a mock user or create a session.
        const foundUser = MOCK_USERS.find(u => u.email === email && u.role === role) || MOCK_USERS.find(u => u.role === role);

        if (foundUser) {
            setUser(foundUser);
            localStorage.setItem('pitch_perfect_user', JSON.stringify(foundUser));
        }
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('pitch_perfect_user');
    };

    const isPlayer = user?.role === 'player';
    const isOwner = user?.role === 'owner';

    return (
        <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user, isPlayer, isOwner }}>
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
