import { useParams, useNavigate } from 'react-router-dom';
import { MOCK_TURFS } from '../../lib/data';
import { Button } from '../../components/ui/Button';
import { MapPin, Star, Check, Info } from 'lucide-react';
import { useState } from 'react';
import { PaymentModal } from '../../components/shared/PaymentModal';

export function TurfDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const turf = MOCK_TURFS.find(t => t.id === id);

    const [selectedDate, setSelectedDate] = useState<string>('');
    const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
    const [isPaymentOpen, setIsPaymentOpen] = useState(false);

    if (!turf) {
        return <div className="text-center py-20">Turf not found</div>;
    }

    const timeSlots = [
        '06:00 - 07:00', '07:00 - 08:00', '08:00 - 09:00',
        '18:00 - 19:00', '19:00 - 20:00', '20:00 - 21:00'
    ];

    const handleBooking = () => {
        setIsPaymentOpen(false);
        navigate('/player/dashboard');
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500 pb-20">
            {/* Header Image */}
            <div className="relative h-[40vh] rounded-3xl overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-t from-dark to-transparent z-10" />
                <img src={turf.image} alt={turf.name} className="w-full h-full object-cover" />
                <div className="absolute bottom-0 left-0 p-8 z-20">
                    <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">{turf.name}</h1>
                    <div className="flex items-center text-gray-300 space-x-4">
                        <span className="flex items-center"><MapPin className="h-5 w-5 mr-1 text-primary" /> {turf.location}</span>
                        <span className="flex items-center"><Star className="h-5 w-5 mr-1 text-yellow-500 fill-yellow-500" /> {turf.rating} ({Math.floor(Math.random() * 500) + 50} Reviews)</span>
                    </div>
                </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    {/* About */}
                    <section className="bg-dark-lighter p-6 rounded-2xl border border-white/5">
                        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                            <Info className="h-5 w-5 text-primary" /> About Arena
                        </h2>
                        <p className="text-gray-400 leading-relaxed">{turf.description}</p>

                        <div className="mt-6 flex flex-wrap gap-4">
                            {turf.amenities.map(amenity => (
                                <div key={amenity} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 text-sm text-gray-300">
                                    <Check className="h-4 w-4 text-green-400" /> {amenity}
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Location Map Placeholder */}
                    <section className="bg-dark-lighter p-6 rounded-2xl border border-white/5 h-64 flex items-center justify-center text-gray-500">
                        Map View Integration Coming Soon
                    </section>
                </div>

                {/* Booking Widget */}
                <div className="lg:col-span-1">
                    <div className="sticky top-24 bg-dark-lighter p-6 rounded-2xl border border-white/5 shadow-xl space-y-6">
                        <h2 className="text-xl font-bold text-white mb-4">Book a Slot</h2>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-400">Select Date</label>
                            <input
                                type="date"
                                className="w-full p-3 rounded-xl bg-dark border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
                                onChange={(e) => setSelectedDate(e.target.value)}
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-400">Select Time</label>
                            <div className="grid grid-cols-2 gap-2">
                                {timeSlots.map(slot => (
                                    <button
                                        key={slot}
                                        onClick={() => setSelectedSlot(slot)}
                                        className={`p-2 text-xs font-bold rounded-lg border transition-all ${selectedSlot === slot
                                            ? 'bg-primary text-dark border-primary'
                                            : 'bg-dark border-white/10 text-gray-400 hover:border-white/30'
                                            }`}
                                    >
                                        {slot}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="pt-4 border-t border-white/10 flex justify-between items-center text-lg font-bold">
                            <span className="text-gray-400">Total</span>
                            <span>₹{turf.pricePerHour}</span>
                        </div>

                        <Button
                            className="w-full"
                            size="lg"
                            disabled={!selectedDate || !selectedSlot}
                            onClick={() => setIsPaymentOpen(true)}
                        >
                            Proceed to Pay
                        </Button>
                    </div>
                </div>
            </div>

            <PaymentModal
                isOpen={isPaymentOpen}
                onClose={() => setIsPaymentOpen(false)}
                onConfirm={handleBooking}
                amount={turf.pricePerHour}
            />
        </div>
    );
}
