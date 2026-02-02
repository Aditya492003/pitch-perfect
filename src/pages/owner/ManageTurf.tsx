import { useParams } from 'react-router-dom';
import { MOCK_TURFS } from '../../lib/data';
import { Button } from '../../components/ui/Button';
import { Save } from 'lucide-react';
import { useState } from 'react';

export function ManageTurf() {
    const { id } = useParams();
    const isNew = !id;
    const existingTurf = MOCK_TURFS.find(t => t.id === id);

    const [name, setName] = useState(existingTurf?.name || '');
    const [price, setPrice] = useState(existingTurf?.pricePerHour?.toString() || '');

    // Mock slot blocking grid
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const hours = ['6-7 AM', '7-8 AM', '6-7 PM', '7-8 PM', '8-9 PM'];
    const [blockedSlots, setBlockedSlots] = useState<string[]>([]);

    const toggleSlot = (day: string, hour: string) => {
        const key = `${day}-${hour}`;
        if (blockedSlots.includes(key)) {
            setBlockedSlots(blockedSlots.filter(s => s !== key));
        } else {
            setBlockedSlots([...blockedSlots, key]);
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500 pb-20">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold text-white">{isNew ? 'List New Turf' : 'Manage ' + existingTurf?.name}</h1>
                <Button className="flex items-center gap-2">
                    <Save className="h-4 w-4" /> Save Changes
                </Button>
            </div>

            <div className="grid lg:grid-cols-2 gap-8">
                {/* Basic Info */}
                <div className="space-y-6">
                    <div className="p-6 rounded-xl bg-dark-lighter border border-white/5 space-y-4">
                        <h2 className="text-xl font-bold text-white mb-4">Venue Details</h2>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-400">Venue Name</label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full p-3 rounded-lg bg-dark border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-400">Price Per Hour (₹)</label>
                            <input
                                type="number"
                                value={price}
                                onChange={(e) => setPrice(e.target.value)}
                                className="w-full p-3 rounded-lg bg-dark border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-400">Amenities (Comma separated)</label>
                            <input
                                type="text"
                                defaultValue={existingTurf?.amenities.join(', ')}
                                className="w-full p-3 rounded-lg bg-dark border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
                            />
                        </div>
                    </div>
                </div>

                {/* Slot Management */}
                <div className="space-y-6">
                    <div className="p-6 rounded-xl bg-dark-lighter border border-white/5 space-y-4">
                        <h2 className="text-xl font-bold text-white mb-4">Slot Management</h2>
                        <p className="text-gray-400 text-sm mb-4">Click to block/unblock recurring slots.</p>

                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr>
                                        <th className="p-2 text-left text-gray-400">Time</th>
                                        {days.map(d => <th key={d} className="p-2 text-center text-gray-400">{d}</th>)}
                                    </tr>
                                </thead>
                                <tbody>
                                    {hours.map(h => (
                                        <tr key={h} className="border-t border-white/5">
                                            <td className="p-2 font-medium text-gray-300">{h}</td>
                                            {days.map(d => {
                                                const isBlocked = blockedSlots.includes(`${d}-${h}`);
                                                return (
                                                    <td key={d} className="p-1">
                                                        <button
                                                            onClick={() => toggleSlot(d, h)}
                                                            className={`w-full h-8 rounded-md transition-colors ${isBlocked
                                                                    ? 'bg-red-500/20 text-red-400 border border-red-500/50'
                                                                    : 'bg-green-500/10 text-green-400 hover:bg-green-500/20'
                                                                }`}
                                                        >
                                                            {isBlocked ? 'Blocked' : 'Open'}
                                                        </button>
                                                    </td>
                                                );
                                            })}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
