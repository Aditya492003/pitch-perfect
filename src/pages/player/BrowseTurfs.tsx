import { useState, useEffect } from 'react';
import { type Turf } from '../../lib/data';
import { TurfCard } from '../../components/shared/TurfCard';
import { Search, Filter, Loader2 } from 'lucide-react';
import API_BASE_URL from '../../lib/api';

export function BrowseTurfs() {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedSport, setSelectedSport] = useState<string | null>(null);
    const [turfs, setTurfs] = useState<Turf[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchTurfs = async () => {
             try {
                 const res = await fetch(`${API_BASE_URL}/api/venues`);
                 if (res.ok) {
                     const data = await res.json();
                     setTurfs(data);
                 }
             } catch (error) {
                 console.error("Failed to load venues:", error);
             } finally {
                 setIsLoading(false);
             }
        };
        fetchTurfs();
    }, []);

    const filteredTurfs = turfs.filter(turf => {
        const matchesSearch = turf.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            turf.location.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesSport = selectedSport ? turf.sports.includes(selectedSport) : true;
        return matchesSearch && matchesSport;
    });

    const uniqueSports = Array.from(new Set(turfs.flatMap(t => t.sports)));

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white">Find Your Arena</h1>
                    <p className="text-gray-400">Book the best turfs in your city</p>
                </div>

                {/* Search Bar */}
                <div className="relative w-full md:w-96">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
                    <input
                        type="text"
                        placeholder="Search by name or location..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full h-12 pl-10 pr-4 rounded-xl bg-dark-lighter border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-primary/50 placeholder:text-gray-500"
                    />
                </div>
            </div>

            {/* Filters */}
            <div className="flex overflow-x-auto pb-2 gap-2 scrollbar-none">
                <button
                    onClick={() => setSelectedSport(null)}
                    className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${!selectedSport ? 'bg-primary text-dark' : 'bg-dark-lighter text-gray-400 hover:text-white'}`}
                >
                    All Sports
                </button>
                {uniqueSports.map(sport => (
                    <button
                        key={sport}
                        onClick={() => setSelectedSport(sport)}
                        className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${selectedSport === sport ? 'bg-primary text-dark' : 'bg-dark-lighter text-gray-400 hover:text-white'}`}
                    >
                        {sport}
                    </button>
                ))}
            </div>

            {/* Grid */}
            {isLoading ? (
                <div className="flex justify-center items-center py-20 text-primary">
                    <Loader2 className="h-12 w-12 animate-spin" />
                </div>
            ) : filteredTurfs.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredTurfs.map(turf => (
                        <TurfCard key={turf.id} turf={turf} />
                    ))}
                </div>
            ) : (
                <div className="text-center py-20 text-gray-500">
                    <Filter className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p className="text-lg">No turfs found matching your criteria.</p>
                </div>
            )}
        </div>
    );
}
