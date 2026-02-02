import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/ui/Button';
import { type UserRole } from '../../lib/data';
import { CheckCircle2 } from 'lucide-react';

export function Login() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { login } = useAuth();

    const [role, setRole] = useState<UserRole>((searchParams.get('role') as UserRole) || 'player');
    const [email, setEmail] = useState('player@demo.com');
    const [isLoading, setIsLoading] = useState(false);

    // Auto-fill demo credentials based on role
    const handleRoleChange = (r: UserRole) => {
        setRole(r);
        setEmail(r === 'player' ? 'player@demo.com' : 'owner@demo.com');
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        // Simulate network delay
        setTimeout(() => {
            login(email, role);
            setIsLoading(false);
            navigate(role === 'owner' ? '/owner/dashboard' : '/player/dashboard');
        }, 1000);
    };

    return (
        <div className="flex items-center justify-center min-h-[80vh]">
            <div className="w-full max-w-md p-8 rounded-2xl bg-dark-lighter border border-white/10 shadow-xl">
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold mb-2">Welcome Back</h2>
                    <p className="text-gray-400">Sign in to your account</p>
                </div>

                {/* Role Toggle */}
                <div className="flex p-1 bg-dark rounded-lg mb-8 border border-white/5">
                    <button
                        onClick={() => handleRoleChange('player')}
                        className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${role === 'player' ? 'bg-primary text-dark shadow-lg' : 'text-gray-400 hover:text-white'
                            }`}
                    >
                        Player
                    </button>
                    <button
                        onClick={() => handleRoleChange('owner')}
                        className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${role === 'owner' ? 'bg-secondary text-white shadow-lg' : 'text-gray-400 hover:text-white'
                            }`}
                    >
                        Turf Owner
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300">Email Address</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full h-10 px-3 rounded-md bg-dark border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
                            placeholder="name@example.com"
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300">Password</label>
                        <input
                            type="password"
                            defaultValue="password"
                            className="w-full h-10 px-3 rounded-md bg-dark border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
                            required
                        />
                    </div>

                    <Button type="submit" className="w-full" size="lg" isLoading={isLoading} variant={role === 'owner' ? 'secondary' : 'default'}>
                        Sign In
                    </Button>

                    <div className="mt-4 p-4 bg-primary/10 rounded-lg text-xs text-green-300 flex gap-2">
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        <p>Demo Mode: Using mock authentication. Any password works.</p>
                    </div>
                </form>
            </div>
        </div>
    );
}
