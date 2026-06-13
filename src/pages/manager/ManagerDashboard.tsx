import { useUser, useAuth } from '@clerk/clerk-react';
import { Button } from '../../components/ui/Button';
import { Users, Search, Plus, Trophy, Activity, Calendar } from 'lucide-react';
import { useState, useEffect } from 'react';
import API_BASE_URL from '../../lib/api';

interface SquadMember {
    id: string;
    firstName: string;
    lastName: string;
    position: string;
    joinedAt: string;
}

interface Match {
    id: string;
    opponent: string;
    result: string;
    date: string;
    score?: string;
}

interface SearchResult {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    position: string;
}

export function ManagerDashboard() {
    const { getToken } = useAuth();
    
    const [teamName, setTeamName] = useState<string>('My Team');
    const [squad, setSquad] = useState<SquadMember[]>([]);
    const [matches, setMatches] = useState<Match[]>([]);
    
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
    const [isSearching, setIsSearching] = useState(false);

    // Modal states
    const [isMatchModalOpen, setIsMatchModalOpen] = useState(false);
    const [matchForm, setMatchForm] = useState({ opponent: '', result: 'win', date: '', score: '' });
    
    const [isEventModalOpen, setIsEventModalOpen] = useState(false);
    const [eventForm, setEventForm] = useState({ matchId: '', playerId: '', eventType: 'goal', minute: '', quantity: 1 });

    const [isLoading, setIsLoading] = useState(true);

    const fetchDashboardData = async () => {
        try {
            const token = await getToken();
            
            // Fetch Squad
            const resSquad = await fetch(`${API_BASE_URL}/api/teams/squad`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (resSquad.ok) {
                const data = await resSquad.json();
                setTeamName(data.team?.name || 'My Team');
                setSquad(data.squad || []);
            }

            // Fetch Matches
            const resMatches = await fetch(`${API_BASE_URL}/api/matches`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (resMatches.ok) {
                setMatches(await resMatches.json());
            }

        } catch (error) {
            console.error('Failed to fetch manager data:', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, [getToken]);

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!searchQuery.trim()) return;
        setIsSearching(true);
        try {
            const token = await getToken();
            const res = await fetch(`${API_BASE_URL}/api/users/search?q=${searchQuery}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if(res.ok) setSearchResults(await res.json());
        } catch (error) {
            console.error('Search failed', error);
        } finally {
            setIsSearching(false);
        }
    };

    const addPlayer = async (playerId: string) => {
        try {
            const token = await getToken();
            const res = await fetch(`${API_BASE_URL}/api/teams/add-player`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}` 
                },
                body: JSON.stringify({ playerId })
            });
            if (res.ok) {
                alert('Player added successfully!');
                setSearchResults(searchResults.filter(p => p.id !== playerId));
                fetchDashboardData(); // Refresh squad
            }
        } catch (error) {
            console.error('Add failed', error);
        }
    };

    const handleCreateMatch = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const token = await getToken();
            const res = await fetch(`${API_BASE_URL}/api/matches`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(matchForm)
            });
            if (res.ok) {
                alert('Match recorded successfully!');
                setIsMatchModalOpen(false);
                setMatchForm({ opponent: '', result: 'win', date: '', score: '' });
                fetchDashboardData();
            }
        } catch(error) { console.error('Create match failed', error); }
    };

    const handleLogEvent = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const token = await getToken();
            const res = await fetch(`${API_BASE_URL}/api/matches/events`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({
                    matchId: eventForm.matchId,
                    playerId: eventForm.playerId,
                    eventType: eventForm.eventType,
                    minute: eventForm.minute ? parseInt(eventForm.minute) : null,
                    quantity: eventForm.quantity
                })
            });
            if (res.ok) {
                alert('Event logged successfully!');
                setIsEventModalOpen(false);
                setEventForm({ matchId: '', playerId: '', eventType: 'goal', minute: '', quantity: 1 });
            }
        } catch(error) { console.error('Log event failed', error); }
    };

    const wins = matches.filter(m => m.result === 'win').length;
    const losses = matches.filter(m => m.result === 'loss').length;
    const matchesPlayed = matches.length;
    const winRate = matchesPlayed > 0 ? Math.round((wins / matchesPlayed) * 100) : 0;

    if (isLoading) return <div className="p-20 text-center text-gray-400 animate-pulse">Loading Manager Data...</div>;

    return (
        <div className="space-y-8 animate-in fade-in duration-500 pb-20">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white">{teamName} - Manager Hub</h1>
                    <p className="text-gray-400">Manage your squad, record matches, and assign stats</p>
                </div>
                {/* We'll implement modals for these later */}
                <div className="flex gap-2">
                    <Button variant="outline" onClick={() => setIsEventModalOpen(true)} className="flex items-center gap-2">
                        <Activity className="h-4 w-4" /> Log Event
                    </Button>
                    <Button onClick={() => setIsMatchModalOpen(true)} className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" /> Create Match
                    </Button>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-6 rounded-xl bg-dark-lighter border border-white/5">
                    <div className="flex items-center gap-3 mb-2">
                        <Trophy className="h-5 w-5 text-primary" />
                        <h3 className="text-gray-400 font-medium">Matches</h3>
                    </div>
                    <p className="text-3xl font-bold text-white">{matchesPlayed}</p>
                </div>
                <div className="p-6 rounded-xl bg-dark-lighter border border-white/5">
                    <div className="flex items-center gap-3 mb-2">
                        <Activity className="h-5 w-5 text-green-400" />
                        <h3 className="text-gray-400 font-medium">Wins</h3>
                    </div>
                    <p className="text-3xl font-bold text-white">{wins}</p>
                </div>
                <div className="p-6 rounded-xl bg-dark-lighter border border-white/5">
                    <div className="flex items-center gap-3 mb-2">
                        <Activity className="h-5 w-5 text-red-400" />
                        <h3 className="text-gray-400 font-medium">Losses</h3>
                    </div>
                    <p className="text-3xl font-bold text-white">{losses}</p>
                </div>
                <div className="p-6 rounded-xl bg-dark-lighter border border-white/5">
                    <div className="flex items-center gap-3 mb-2">
                        <Trophy className="h-5 w-5 text-yellow-400" />
                        <h3 className="text-gray-400 font-medium">Win Rate</h3>
                    </div>
                    <p className="text-3xl font-bold text-white">{winRate}%</p>
                </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
                {/* Squad List */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold text-white flex items-center gap-2">
                            <Users className="h-5 w-5 text-primary" /> Active Squad
                        </h2>
                    </div>

                    <div className="bg-dark-lighter border border-white/5 rounded-xl overflow-hidden">
                        {squad.length === 0 ? (
                            <div className="p-8 text-center text-gray-500">
                                No players in your squad yet. Search and add them below!
                            </div>
                        ) : (
                            <table className="w-full text-left text-sm text-gray-400">
                                <thead className="bg-white/5 text-gray-300">
                                    <tr>
                                        <th className="px-6 py-4 font-medium">Player Name</th>
                                        <th className="px-6 py-4 font-medium">Position</th>
                                        <th className="px-6 py-4 font-medium text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {squad.map((player) => (
                                        <tr key={player.id} className="hover:bg-white/5 transition-colors">
                                            <td className="px-6 py-4 font-medium text-white">{player.firstName} {player.lastName}</td>
                                            <td className="px-6 py-4">
                                                <span className="px-2 py-1 text-xs font-medium rounded-md bg-white/10 text-gray-300">
                                                    {player.position || 'Any'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <button className="text-red-400 hover:text-red-300 text-xs font-medium">Remove</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>

                    {/* Match History */}
                    <div className="flex items-center justify-between mt-4">
                        <h2 className="text-xl font-bold text-white flex items-center gap-2">
                            <Calendar className="h-5 w-5 text-primary" /> Match History
                        </h2>
                    </div>

                    <div className="bg-dark-lighter border border-white/5 rounded-xl overflow-hidden">
                        {matches.length === 0 ? (
                            <div className="p-8 text-center text-gray-500">
                                No matches recorded yet. Click 'Create Match' to get started!
                            </div>
                        ) : (
                            <table className="w-full text-left text-sm text-gray-400">
                                <thead className="bg-white/5 text-gray-300">
                                    <tr>
                                        <th className="px-6 py-4 font-medium">Date</th>
                                        <th className="px-6 py-4 font-medium">Opponent</th>
                                        <th className="px-6 py-4 font-medium text-center">Score</th>
                                        <th className="px-6 py-4 font-medium text-right">Result</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {matches.map((match) => (
                                        <tr key={match.id} className="hover:bg-white/5 transition-colors">
                                            <td className="px-6 py-4">{new Date(match.date).toLocaleDateString()}</td>
                                            <td className="px-6 py-4 font-medium text-white">{match.opponent}</td>
                                            <td className="px-6 py-4 text-center font-bold text-white tracking-wider">
                                                {match.score || '-'}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <span className={`px-2 py-1 text-xs font-bold uppercase rounded-md ${
                                                    match.result === 'win' ? 'bg-green-500/20 text-green-400' :
                                                    match.result === 'loss' ? 'bg-red-500/20 text-red-400' :
                                                    'bg-yellow-500/20 text-yellow-400'
                                                }`}>
                                                    {match.result}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>

                {/* Search & Recruit */}
                <div className="space-y-6">
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                        <Search className="h-5 w-5 text-primary" /> Recruit Players
                    </h2>
                    <div className="bg-dark-lighter border border-white/5 rounded-xl p-6">
                        <form onSubmit={handleSearch} className="flex gap-2 mb-6">
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search by name or email..."
                                className="flex-1 p-3 rounded-lg bg-dark border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm"
                            />
                            <Button type="submit" disabled={isSearching} className="px-4">
                                <Search className="h-4 w-4" />
                            </Button>
                        </form>

                        <div className="space-y-3">
                            {searchResults.length === 0 && searchQuery && !isSearching && (
                                <p className="text-sm text-gray-500 text-center py-4">No players found.</p>
                            )}
                            {searchResults.map((user) => (
                                <div key={user.id} className="flex items-center justify-between p-3 rounded-lg border border-white/5 bg-dark">
                                    <div>
                                        <p className="text-sm font-medium text-white">{user.firstName} {user.lastName}</p>
                                        <p className="text-xs text-gray-500">{user.position || 'Player'} • {user.email}</p>
                                    </div>
                                    <button 
                                        onClick={() => addPlayer(user.id)}
                                        className="p-2 hover:bg-primary/20 rounded-full text-primary transition-colors"
                                        title="Add to Squad"
                                    >
                                        <Plus className="h-4 w-4" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Create Match Modal */}
            {isMatchModalOpen && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
                    <div className="bg-dark border border-white/10 rounded-2xl p-6 w-full max-w-md">
                        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                            <Trophy className="h-5 w-5 text-primary" /> Create Match Record
                        </h2>
                        <form onSubmit={handleCreateMatch} className="space-y-4">
                            <div>
                                <label className="block text-sm text-gray-400 mb-1">Opponent Team</label>
                                <input required type="text" value={matchForm.opponent} onChange={e => setMatchForm({...matchForm, opponent: e.target.value})} className="w-full p-2.5 rounded-lg bg-dark-lighter border border-white/10 text-white" placeholder="e.g. Red Devils FC" />
                            </div>
                            <div>
                                <label className="block text-sm text-gray-400 mb-1">Match Date</label>
                                <input required type="date" value={matchForm.date} onChange={e => setMatchForm({...matchForm, date: e.target.value})} className="w-full p-2.5 rounded-lg bg-dark-lighter border border-white/10 text-white" />
                            </div>
                            <div>
                                <label className="block text-sm text-gray-400 mb-1">Result</label>
                                <select value={matchForm.result} onChange={e => setMatchForm({...matchForm, result: e.target.value})} className="w-full p-2.5 rounded-lg bg-dark-lighter border border-white/10 text-white">
                                    <option value="win">Win</option>
                                    <option value="loss">Loss</option>
                                    <option value="draw">Draw</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm text-gray-400 mb-1">Score (Optional)</label>
                                <input type="text" value={matchForm.score} onChange={e => setMatchForm({...matchForm, score: e.target.value})} className="w-full p-2.5 rounded-lg bg-dark-lighter border border-white/10 text-white" placeholder="e.g. 3-1" />
                            </div>
                            <div className="flex justify-end gap-2 mt-6">
                                <Button type="button" variant="ghost" onClick={() => setIsMatchModalOpen(false)}>Cancel</Button>
                                <Button type="submit">Save Match</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Log Event Modal */}
            {isEventModalOpen && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
                    <div className="bg-dark border border-white/10 rounded-2xl p-6 w-full max-w-md">
                        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                            <Activity className="h-5 w-5 text-primary" /> Log Event Statistic
                        </h2>
                        <form onSubmit={handleLogEvent} className="space-y-4">
                            <div>
                                <label className="block text-sm text-gray-400 mb-1">Select Match</label>
                                <select required value={eventForm.matchId} onChange={e => setEventForm({...eventForm, matchId: e.target.value})} className="w-full p-2.5 rounded-lg bg-dark-lighter border border-white/10 text-white">
                                    <option value="" disabled>Choose a match...</option>
                                    {matches.map(m => <option key={m.id} value={m.id}>vs {m.opponent} {m.score ? `(${m.score})` : ''} - {new Date(m.date).toLocaleDateString()}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm text-gray-400 mb-1">Select Player</label>
                                <select required value={eventForm.playerId} onChange={e => setEventForm({...eventForm, playerId: e.target.value})} className="w-full p-2.5 rounded-lg bg-dark-lighter border border-white/10 text-white">
                                    <option value="" disabled>Choose a player...</option>
                                    {squad.map(p => <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm text-gray-400 mb-1">Event Type</label>
                                <select required value={eventForm.eventType} onChange={e => setEventForm({...eventForm, eventType: e.target.value})} className="w-full p-2.5 rounded-lg bg-dark-lighter border border-white/10 text-white">
                                    <option value="goal">Goal Scored</option>
                                    <option value="assist">Assist</option>
                                    <option value="save">Save (Goalkeeper)</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm text-gray-400 mb-1">Minute (Optional)</label>
                                <input type="number" min="1" max="120" value={eventForm.minute} onChange={e => setEventForm({...eventForm, minute: e.target.value})} className="w-full p-2.5 rounded-lg bg-dark-lighter border border-white/10 text-white" placeholder="e.g. 45" />
                            </div>
                            <div>
                                <label className="block text-sm text-gray-400 mb-1">Quantity (How many?)</label>
                                <input type="number" min="1" max="20" required value={eventForm.quantity} onChange={e => setEventForm({...eventForm, quantity: parseInt(e.target.value) || 1})} className="w-full p-2.5 rounded-lg bg-dark-lighter border border-white/10 text-white" />
                            </div>
                            <div className="flex justify-end gap-2 mt-6">
                                <Button type="button" variant="ghost" onClick={() => setIsEventModalOpen(false)}>Cancel</Button>
                                <Button type="submit">Log Event</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
