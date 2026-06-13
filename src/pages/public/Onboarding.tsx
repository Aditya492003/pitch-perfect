import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, useUser } from '@clerk/clerk-react';
import { Button } from '../../components/ui/Button';
import { Trophy, Home, Users, ArrowLeft } from 'lucide-react';
import { Navigate } from 'react-router-dom';
import API_BASE_URL from '../../lib/api';

export function Onboarding() {
    const { user, isLoaded } = useUser();
    const { getToken } = useAuth();
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const [selectedRole, setSelectedRole] = useState<'player' | 'owner' | 'manager' | null>(null);
    const [position, setPosition] = useState('Forward');
    const [bio, setBio] = useState('');
    const [teamName, setTeamName] = useState('');

    // If the user already has a role, redirect to their dashboard
    if (isLoaded && user) {
        const role = user.publicMetadata?.role as string;
        if (role === 'owner') return <Navigate to="/owner/dashboard" replace />;
        if (role === 'manager') return <Navigate to="/manager/dashboard" replace />;
        if (role === 'player') return <Navigate to="/player/dashboard" replace />;
    }

    const handleRoleSubmit = async () => {
        if (!selectedRole) return;
        setIsLoading(true);
        try {
            const token = await getToken();
            const response = await fetch(`${API_BASE_URL}/api/user/role`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ 
                    role: selectedRole,
                    position: selectedRole === 'player' ? position : undefined,
                    bio: selectedRole === 'player' ? bio : undefined,
                    teamName: selectedRole === 'manager' ? teamName : undefined
                })
            });

            if (!response.ok) {
                throw new Error('Failed to assign role');
            }

            // Reload the Clerk user to fetch updated publicMetadata
            if (user) {
                await user.reload();
            }
            
            if (selectedRole === 'owner') navigate('/owner/dashboard');
            else if (selectedRole === 'manager') navigate('/manager/dashboard');
            else navigate('/player/dashboard');
        } catch (error) {
            console.error(error);
            alert("Error setting up your account. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    if (!isLoaded || !user) return null;

    return (
        <div className="flex items-center justify-center min-h-[80vh]">
            <div className="w-full max-w-4xl p-8 rounded-2xl bg-dark-lighter border border-white/10 shadow-xl text-center">
                {!selectedRole ? (
                    <>
                        <h2 className="text-3xl font-bold mb-4">Welcome to Pitch Perfect!</h2>
                        <p className="text-gray-400 mb-8">How do you plan to use our platform?</p>

                        <div className="grid md:grid-cols-3 gap-6">
                            {/* Player Option */}
                            <div 
                                onClick={() => setSelectedRole('player')}
                                className="p-6 rounded-xl border-2 border-white/10 hover:border-primary hover:bg-primary/5 transition-all cursor-pointer flex flex-col items-center gap-4"
                            >
                                <div className="h-16 w-16 rounded-full bg-primary/20 flex items-center justify-center">
                                    <Trophy className="h-8 w-8 text-primary" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold mb-2">I am a Player</h3>
                                    <p className="text-sm text-gray-400">Find turfs, join a team, and track your match statistics.</p>
                                </div>
                                <Button className="w-full mt-auto" variant="outline">Select Player</Button>
                            </div>

                            {/* Manager Option */}
                            <div 
                                onClick={() => setSelectedRole('manager')}
                                className="p-6 rounded-xl border-2 border-white/10 hover:border-purple-500 hover:bg-purple-500/5 transition-all cursor-pointer flex flex-col items-center gap-4"
                            >
                                <div className="h-16 w-16 rounded-full bg-purple-500/20 flex items-center justify-center">
                                    <Users className="h-8 w-8 text-purple-500" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold mb-2">I am a Manager / Coach</h3>
                                    <p className="text-sm text-gray-400">Create teams, manage rosters, log match events and player stats.</p>
                                </div>
                                <Button className="w-full mt-auto" variant="outline">Select Manager</Button>
                            </div>

                            {/* Owner Option */}
                            <div 
                                onClick={() => {
                                    setSelectedRole('owner');
                                    // Owners don't have a sub-form, submit directly later
                                }}
                                className="p-6 rounded-xl border-2 border-white/10 hover:border-secondary hover:bg-secondary/5 transition-all cursor-pointer flex flex-col items-center gap-4"
                            >
                                <div className="h-16 w-16 rounded-full bg-secondary/20 flex items-center justify-center">
                                    <Home className="h-8 w-8 text-secondary" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold mb-2">I am a Turf Owner</h3>
                                    <p className="text-sm text-gray-400">List your venues, manage bookings, and increase revenue.</p>
                                </div>
                                <Button className="w-full mt-auto" variant="outline">Select Owner</Button>
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="max-w-md mx-auto text-left space-y-6">
                        <button onClick={() => setSelectedRole(null)} className="flex items-center text-gray-400 hover:text-white mb-4">
                            <ArrowLeft className="h-4 w-4 mr-2" /> Back to roles
                        </button>

                        {selectedRole === 'player' && (
                            <>
                                <h2 className="text-2xl font-bold text-white">Player Details</h2>
                                <p className="text-gray-400">Let managers know where you play best.</p>
                                
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-gray-400">Preferred Position</label>
                                        <select 
                                            value={position} 
                                            onChange={(e) => setPosition(e.target.value)}
                                            className="w-full p-3 rounded-lg bg-dark border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
                                        >
                                            <option value="Goalkeeper">Goalkeeper</option>
                                            <option value="Defender">Defender</option>
                                            <option value="Midfielder">Midfielder</option>
                                            <option value="Forward">Forward</option>
                                        </select>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-gray-400">Bio (Optional)</label>
                                        <textarea 
                                            value={bio}
                                            onChange={(e) => setBio(e.target.value)}
                                            rows={3}
                                            placeholder="A brief introduction about your playstyle..."
                                            className="w-full p-3 rounded-lg bg-dark border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
                                        />
                                    </div>
                                </div>
                            </>
                        )}

                        {selectedRole === 'manager' && (
                            <>
                                <h2 className="text-2xl font-bold text-white">Manager Setup</h2>
                                <p className="text-gray-400">Create your team to start recruiting players.</p>

                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-gray-400">Team Name</label>
                                        <input 
                                            type="text" 
                                            value={teamName}
                                            onChange={(e) => setTeamName(e.target.value)}
                                            placeholder="e.g. Manchester City"
                                            className="w-full p-3 rounded-lg bg-dark border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
                                        />
                                    </div>
                                </div>
                            </>
                        )}

                        {selectedRole === 'owner' && (
                            <>
                                <h2 className="text-2xl font-bold text-white">Ready to Go</h2>
                                <p className="text-gray-400">Click below to enter your dashboard.</p>
                            </>
                        )}

                        <Button 
                            className="w-full" 
                            size="lg"
                            onClick={handleRoleSubmit}
                            disabled={isLoading || (selectedRole === 'manager' && !teamName.trim())}
                        >
                            {isLoading ? 'Completing Setup...' : 'Complete Setup'}
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
}
