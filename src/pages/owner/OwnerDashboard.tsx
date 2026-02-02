import { MOCK_TURFS, MOCK_BOOKINGS } from '../../lib/data';
import { Button } from '../../components/ui/Button';
import { Plus, DollarSign, Calendar, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';

export function OwnerDashboard() {
    // Mock calculations
    const totalRevenue = MOCK_BOOKINGS.filter(b => b.status === 'confirmed').reduce((acc, curr) => acc + curr.price, 0);
    const activeBookings = MOCK_BOOKINGS.length;
    const totalTurfs = MOCK_TURFS.filter(t => t.ownerId === 'u2').length; // Assuming current user is u2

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

            {/* Turfs List */}
            <div className="space-y-6">
                <h2 className="text-xl font-bold text-white">My Venues</h2>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {MOCK_TURFS.filter(t => t.ownerId === 'u2').map(turf => (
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
