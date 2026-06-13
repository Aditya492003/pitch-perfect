import { type Turf, type Booking } from '../../lib/data';
import { Button } from '../../components/ui/Button';
import { Plus, DollarSign, Calendar, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useAuth } from '@clerk/clerk-react';
import API_BASE_URL from '../../lib/api';

export function OwnerDashboard() {
    const { getToken } = useAuth();
    const [turfs, setTurfs] = useState<Turf[]>([]);
    const [myBookings, setMyBookings] = useState<Booking[]>([]);
    const [fetchError, setFetchError] = useState<string | null>(null);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const token = await getToken();

                // Fetch Turfs
                const resTurfs = await fetch(`${API_BASE_URL}/api/venues/owner`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (resTurfs.ok) {
                    setTurfs(await resTurfs.json());
                } else {
                    setFetchError(`HTTP ${resTurfs.status}: ${await resTurfs.text()}`);
                }

                // Fetch Bookings
                const resBookings = await fetch(`${API_BASE_URL}/api/bookings/owner`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (resBookings.ok) {
                    setMyBookings(await resBookings.json());
                }
            } catch (error: any) {
                console.error("Error fetching dashboard data:", error);
                setFetchError(error.message);
            }
        };
        fetchDashboardData();
    }, [getToken]);
    // Calculate Analytics
    const totalTurfs = turfs.length;
    const activeBookings = myBookings.filter(b => b.status !== 'cancelled').length;

    // Revenue logic
    const totalRevenue = myBookings.reduce((sum, b) => sum + (b.price || 0), 0);

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white">Owner Dashboard</h1>
                    <p className="text-gray-400">Manage your venues and track performance</p>
                </div>
                <Link to="/owner/turf/new">
                    <Button className="flex items-center gap-2">
                        <Plus className="h-4 w-4" /> Add New Turf
                    </Button>
                </Link>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-6 rounded-xl bg-dark-lighter border border-white/5 md:col-span-1">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-green-500/10 rounded-lg text-green-500">
                            <DollarSign className="h-6 w-6" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-400">Total Revenue</p>
                            <h3 className="text-2xl font-bold text-white">₹{totalRevenue.toLocaleString()}</h3>
                        </div>
                    </div>
                </div>

                <div className="p-6 rounded-xl bg-dark-lighter border border-white/5 md:col-span-1">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-blue-500/10 rounded-lg text-blue-500">
                            <Calendar className="h-6 w-6" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-400">Active Bookings</p>
                            <h3 className="text-2xl font-bold text-white">{activeBookings}</h3>
                        </div>
                    </div>
                </div>

                <div className="p-6 rounded-xl bg-dark-lighter border border-white/5 md:col-span-1">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-purple-500/10 rounded-lg text-purple-500">
                            <TrendingUp className="h-6 w-6" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-400">Turfs Managed</p>
                            <h3 className="text-2xl font-bold text-white">{totalTurfs}</h3>
                        </div>
                    </div>
                </div>
            </div>

            {/* Recent Bookings List */}
            <div className="space-y-6">
                <h2 className="text-xl font-bold text-white">Recent Bookings</h2>
                {myBookings.length === 0 ? (
                    <div className="p-8 text-center bg-dark-lighter border border-white/5 rounded-xl text-gray-500">
                        No bookings yet. They will appear here once players start booking!
                    </div>
                ) : (
                    <div className="bg-dark-lighter border border-white/5 rounded-xl overflow-hidden">
                        <table className="w-full text-left text-sm text-gray-400">
                            <thead className="bg-white/5 text-gray-300">
                                <tr>
                                    <th className="px-6 py-4 font-medium">Turf</th>
                                    <th className="px-6 py-4 font-medium">Date</th>
                                    <th className="px-6 py-4 font-medium">Time Slot</th>
                                    <th className="px-6 py-4 font-medium">Revenue</th>
                                    <th className="px-6 py-4 font-medium">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {myBookings.slice(0, 10).map((booking) => (
                                    <tr key={booking.id} className="hover:bg-white/5 transition-colors">
                                        <td className="px-6 py-4 font-medium text-white">{booking.turfName || 'Unknown Turf'}</td>
                                        <td className="px-6 py-4">{booking.date}</td>
                                        <td className="px-6 py-4">{booking.timeSlot}</td>
                                        <td className="px-6 py-4 text-green-400 font-medium">₹{booking.price}</td>
                                        <td className="px-6 py-4">
                                            <span className="px-2 py-1 text-xs font-medium rounded-md bg-green-500/20 text-green-400 capitalize">
                                                {booking.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Turfs List */}
            <div className="space-y-6">
                <h2 className="text-xl font-bold text-white">My Venues</h2>
                {fetchError && (
                    <div className="p-4 bg-red-500/20 border border-red-500 text-red-100 rounded-lg">
                        Failed to load venues. Error: {fetchError}
                    </div>
                )}
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {turfs.map(turf => (
                        <div key={turf.id} className="group relative bg-dark-lighter rounded-xl border border-white/10 overflow-hidden hover:border-primary/50 transition-colors">
                            <div className="aspect-video relative">
                                <img src={turf.image} alt={turf.name} className="w-full h-full object-cover" />
                                <div className="absolute inset-0 bg-gradient-to-t from-dark/90 to-transparent" />
                                <div className="absolute bottom-4 left-4 right-4">
                                    <h3 className="font-bold text-white text-lg">{turf.name}</h3>
                                    <p className="text-sm text-gray-400">{turf.location}</p>
                                </div>
                            </div>
                            <div className="p-4 flex gap-2">
                                <Link to={`/owner/turf/${turf.id}`} className="flex-1">
                                    <Button variant="outline" size="sm" className="w-full">Manage</Button>
                                </Link>
                                <Button variant="ghost" size="sm" className="text-red-400 hover:text-red-300 hover:bg-red-900/10">Delete</Button>
                            </div>
                        </div>
                    ))}

                    {/* Add New Placeholder Card */}
                    <Link to="/owner/turf/new" className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-white/10 rounded-xl hover:border-primary/50 hover:bg-white/5 transition-colors cursor-pointer text-gray-400 hover:text-white">
                        <Plus className="h-10 w-10 mb-2" />
                        <span className="font-medium">Add New Venue</span>
                    </Link>
                </div>
            </div>
        </div>
    );
}
