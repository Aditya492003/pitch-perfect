import { type Turf } from '../../lib/data';
import { Button } from '../ui/Button';
import { MapPin, Star, IndianRupee } from 'lucide-react';
import { Link } from 'react-router-dom';

interface TurfCardProps {
    turf: Turf;
}

export function TurfCard({ turf }: TurfCardProps) {
    return (
        <div className="group relative rounded-xl bg-dark-lighter border border-white/10 overflow-hidden hover:border-primary/50 transition-all duration-300 hover:shadow-[0_0_20px_rgba(57,255,20,0.1)]">
            {/* Image container with overlay */}
            <div className="aspect-video relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-t from-dark/90 to-transparent z-10" />
                <img
                    src={turf.image}
                    alt={turf.name}
                    className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute top-4 right-4 z-20 bg-dark/80 backdrop-blur-sm px-2 py-1 rounded-md flex items-center gap-1 border border-white/10">
                    <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                    <span className="font-bold text-sm">{turf.rating}</span>
                </div>
            </div>

            {/* Content */}
            <div className="p-5 space-y-4">
                <div>
                    <h3 className="text-xl font-bold text-white group-hover:text-primary transition-colors">{turf.name}</h3>
                    <div className="flex items-center text-gray-400 text-sm mt-1">
                        <MapPin className="h-4 w-4 mr-1 stroke-primary" />
                        {turf.location}
                    </div>
                </div>

                <div className="flex flex-wrap gap-2">
                    {turf.sports.map((sport) => (
                        <span key={sport} className="px-2 py-1 text-xs font-medium rounded-md bg-white/5 text-gray-300 border border-white/10">
                            {sport}
                        </span>
                    ))}
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-white/10">
                    <div>
                        <p className="text-gray-400 text-xs uppercase tracking-wider">Per Hour</p>
                        <div className="flex items-center text-lg font-bold text-white">
                            <IndianRupee className="h-4 w-4" />
                            {turf.pricePerHour}
                        </div>
                    </div>
                    <Link to={`/turfs/${turf.id}`}>
                        <Button size="sm">Book Now</Button>
                    </Link>
                </div>
            </div>
        </div>
    );
}
