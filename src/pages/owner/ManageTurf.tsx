import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Save, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '@clerk/clerk-react';
import API_BASE_URL from '../../lib/api';

export function ManageTurf() {
    const { id } = useParams();
    const isNew = !id;
    const navigate = useNavigate();
    const { getToken } = useAuth();
    
    const [name, setName] = useState('');
    const [price, setPrice] = useState('');
    const [location, setLocation] = useState('');
    const [sportsStr, setSportsStr] = useState('');
    const [amenitiesStr, setAmenitiesStr] = useState('');
    const [description, setDescription] = useState('');
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    // Fetch existing turf if needed (for PUT later - currently backend only has POST, so edit might fail if not implemented, but we'll try to POST if isNew)
    // Note: If you implement PUT /api/venues/:id, add fetch logic here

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

    const handleSave = async () => {
        setIsLoading(true);
        try {
            const token = await getToken();

            let imageUrl = '';
            if (imageFile) {
                const formData = new FormData();
                formData.append('image', imageFile);

                const uploadRes = await fetch(`${API_BASE_URL}/api/upload`, {
                    method: 'POST',
                    headers: {
                        Authorization: `Bearer ${token}`
                    },
                    body: formData
                });

                if (!uploadRes.ok) throw new Error('Failed to upload image');
                const uploadData = await uploadRes.json();
                imageUrl = uploadData.url;
            }

            const data = {
                id: isNew ? 't_' + Date.now() : id,
                name,
                location,
                sports: sportsStr.split(',').map(s => s.trim()).filter(Boolean),
                pricePerHour: parseInt(price),
                image: imageUrl,
                amenities: amenitiesStr.split(',').map(s => s.trim()).filter(Boolean),
                description
            };

            const response = await fetch(`${API_BASE_URL}/api/venues`, {
                method: 'POST', // Use POST for both for now, ON CONFLICT can be handled by backend if we add it
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(data)
            });

            if (!response.ok) throw new Error('Failed to save venue');
            
            navigate('/owner/dashboard');
        } catch (error) {
            console.error('Error saving venue:', error);
            alert('Failed to save turf');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500 pb-20">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold text-white">{isNew ? 'List New Turf' : 'Manage Turf'}</h1>
                <Button onClick={handleSave} disabled={isLoading} className="flex items-center gap-2">
                    {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    Save Changes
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
                                placeholder="e.g Strike Zone Arena"
                                className="w-full p-3 rounded-lg bg-dark border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-400">Location</label>
                            <input
                                type="text"
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                                placeholder="e.g Downtown Sports Complex"
                                className="w-full p-3 rounded-lg bg-dark border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-400">Price Per Hour (₹)</label>
                                <input
                                    type="number"
                                    value={price}
                                    onChange={(e) => setPrice(e.target.value)}
                                    placeholder="1200"
                                    className="w-full p-3 rounded-lg bg-dark border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-400">Sports (Comma separated)</label>
                                <input
                                    type="text"
                                    value={sportsStr}
                                    onChange={(e) => setSportsStr(e.target.value)}
                                    placeholder="Football, Cricket"
                                    className="w-full p-3 rounded-lg bg-dark border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-400">Venue Image</label>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => {
                                    if (e.target.files && e.target.files[0]) {
                                        setImageFile(e.target.files[0]);
                                    }
                                }}
                                className="w-full p-3 rounded-lg bg-dark border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-primary/50 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-bold file:bg-primary file:text-dark hover:file:bg-primary/90"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-400">Amenities (Comma separated)</label>
                            <input
                                type="text"
                                value={amenitiesStr}
                                onChange={(e) => setAmenitiesStr(e.target.value)}
                                placeholder="Parking, Floodlights"
                                className="w-full p-3 rounded-lg bg-dark border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-400">Description</label>
                            <textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="A beautiful turf for your 5A side games..."
                                rows={3}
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
