import { useAuth } from '../../context/AuthContext';
import { MOCK_STATS, MOCK_BOOKINGS, MOCK_TURFS } from '../../lib/data';
import { Trophy, Activity, Calendar, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button';

export function PlayerDashboard() {
    const { user } = useAuth();

    // Filter bookings for current user
    const myBookings = MOCK_BOOKINGS.filter(b => b.userId === user?.id);

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* Welcome Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white">Hey, {user?.name.split(' ')[0]} 👋</h1>
                    <p className="text-gray-400">Ready to dominate the field?</p>
                </div>
                <Link to="/turfs">
                    <Button>Book New Game</Button>
                </Link>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <StatCard icon={<Activity className="text-primary" />} value={MOCK_STATS.matchesPlayed} label="Matches Played" />
                <StatCard icon={<Trophy className="text-secondary" />} value={MOCK_STATS.goalsScored} label="Goals Scored" />
                <StatCard icon={<Trophy className="text-yellow-500" />} value={MOCK_STATS.manOfTheMatch} label="Man of Match" />
                <StatCard icon={<Activity className="text-accent" />} value={`${MOCK_STATS.winRate}%`} label="Win Rate" />
            </div>

            {/* Recent Activity / Bookings */}
            <div className="grid lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                        <Calendar className="h-5 w-5 text-primary" />
                        Upcoming Games
                    </h2>

                    <div className="space-y-4">
                        {myBookings.length > 0 ? (
                            myBookings.map(booking => {
                                const turf = MOCK_TURFS.find(t => t.id === booking.turfId);
                                return (
                                    <div key={booking.id} className="flex flex-col md:flex-row items-start md:items-center justify-between p-4 rounded-xl bg-dark-lighter border border-white/5 hover:border-primary/30 transition-colors gap-4">

                                        <div className="flex items-center gap-4">
                                            <img src={turf?.image} alt={turf?.name} className="h-16 w-24 object-cover rounded-lg" />
                                            <div>
                                                <h3 className="font-bold text-lg">{turf?.name}</h3>
                                                <div className="flex items-center text-sm text-gray-400 gap-3 mt-1">
                                                    <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {booking.date}</span>
                                                    <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {booking.timeSlot}</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3 w-full md:w-auto mt-2 md:mt-0">
                                            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${booking.status === 'confirmed' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
                                                }`}>
                                                {booking.status}
                                            </span>
                                            <Button variant="outline" size="sm">Details</Button>
                                        </div>

                                    </div>
                                );
                            })
                        ) : (
                            <div className="text-center p-8 bg-dark-lighter rounded-xl border border-white/5 text-gray-500">
                                No upcoming games. Time to book one!
                            </div>
                        )}
                    </div>
                </div>

                {/* Friend Requests / Notifications (Mock) */}
                <div className="space-y-6">
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                        <Users className="h-5 w-5 text-secondary" />
                        Squad
                    </h2>
                    <div className="p-6 rounded-xl bg-dark-lighter border border-white/5 space-y-4 text-center">
                        <p className="text-gray-400">Connect with friends to see their stats and challenge them.</p>
                        <Button variant="ghost" className="w-full">Find Friends</Button>
                    </div>
                </div>
            </div>
        </div>
    );
}

function StatCard({ icon, value, label }: { icon: React.ReactNode, value: string | number, label: string }) {
    return (
        <div className="p-4 rounded-xl bg-dark-lighter border border-white/5 flex flex-col items-center justify-center text-center hover:bg-white/5 transition-colors">
            <div className="mb-2 p-3 bg-dark rounded-full">{icon}</div>
            <div className="text-2xl font-bold text-white">{value}</div>
            <div className="text-xs text-gray-400 font-medium uppercase tracking-wider">{label}</div>
        </div>
    );
}

import { Users } from 'lucide-react';
