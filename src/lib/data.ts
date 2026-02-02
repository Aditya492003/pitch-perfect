// Icons removed as they were unused

// Mock Types
export type UserRole = 'player' | 'owner';

export interface User {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    avatar?: string;
}

export interface Turf {
    id: string;
    name: string;
    location: string;
    sports: string[];
    pricePerHour: number;
    rating: number;
    image: string;
    ownerId: string;
    amenities: string[];
    description: string;
}

export interface Booking {
    id: string;
    turfId: string;
    userId: string;
    date: string;
    timeSlot: string;
    status: 'confirmed' | 'pending' | 'cancelled';
    price: number;
}

export interface PlayerStats {
    matchesPlayed: number;
    goalsScored: number;
    manOfTheMatch: number;
    winRate: number;
}

// Mock Data
export const MOCK_USERS: User[] = [
    {
        id: 'u1',
        name: 'Aditya Player',
        email: 'player@demo.com',
        role: 'player',
        avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=400&h=400&fit=crop'
    },
    {
        id: 'u2',
        name: 'Turf King Owner',
        email: 'owner@demo.com',
        role: 'owner',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop'
    }
];

export const MOCK_TURFS: Turf[] = [
    {
        id: 't1',
        name: 'Strike Zone Arena',
        location: 'Downtown Sports Complex',
        sports: ['Football', 'Cricket'],
        pricePerHour: 1200,
        rating: 4.8,
        ownerId: 'u2',
        image: 'https://images.unsplash.com/photo-1529900748604-07564a03e7a6?w=800&q=80',
        amenities: ['Floodlights', 'Changing Room', 'Parking', 'Water'],
        description: 'Premier 5A side football turf with FIFA duality grass.'
    },
    {
        id: 't2',
        name: 'Smash Court',
        location: 'Westside Mall Rooftop',
        sports: ['Badminton', 'Tennis'],
        pricePerHour: 800,
        rating: 4.5,
        ownerId: 'u2',
        image: 'https://images.unsplash.com/photo-1626224583764-847890e05378?w=800&q=80',
        amenities: ['Pro Flooring', 'Equipment Rental'],
        description: 'High quality synthetic badminton courts.'
    },
    {
        id: 't3',
        name: 'Goal Diggers Turf',
        location: 'North Avenue',
        sports: ['Football'],
        pricePerHour: 1500,
        rating: 4.9,
        ownerId: 'u3', // Another owner
        image: 'https://images.unsplash.com/photo-1556056504-5c7696c4c28d?w=800&q=80',
        amenities: ['Floodlights', 'Cafe', 'Dugouts'],
        description: 'The biggest 7A side turf in the city.'
    },
    {
        id: 't4',
        name: 'Thunder Bolt Arena',
        location: 'City Center Mall',
        sports: ['Cricket', 'Football'],
        pricePerHour: 1000,
        rating: 4.6,
        ownerId: 'u2',
        image: 'https://images.unsplash.com/photo-1518605348439-e47b90af623e?w=800&q=80',
        amenities: ['AC Waiting Area', 'Pro Shop', 'Locker Room'],
        description: 'Indoor box cricket and football arena with premium astroturf.'
    },
    {
        id: 't5',
        name: 'Skyline Sports Hub',
        location: 'Tech Park Roof',
        sports: ['Basketball', 'Tennis'],
        pricePerHour: 1800,
        rating: 4.9,
        ownerId: 'u3',
        image: 'https://images.unsplash.com/photo-1505666287802-931dc83948e9?w=800&q=80',
        amenities: ['Floodlights', 'Shower', 'Refreshments'],
        description: 'Breathtaking rooftop courts for high-octane games.'
    },
    {
        id: 't6',
        name: 'Green Field',
        location: 'Suburb Gardens',
        sports: ['Football'],
        pricePerHour: 900,
        rating: 4.2,
        ownerId: 'u4',
        image: 'https://images.unsplash.com/photo-1459865264687-595d652de67e?w=800&q=80',
        amenities: ['Parking', 'First Aid'],
        description: 'Affordable community turf perfect for casual games.'
    },
    {
        id: 't7',
        name: 'Ace Badminton Club',
        location: 'East End Complex',
        sports: ['Badminton'],
        pricePerHour: 600,
        rating: 4.7,
        ownerId: 'u2',
        image: 'https://images.unsplash.com/photo-1553481187-be93c21490a9?w=800&q=80',
        amenities: ['Wooden Flooring', 'Racket Rental', 'Trainer'],
        description: 'Professional standard badminton courts for serious players.'
    },
    {
        id: 't8',
        name: 'All Star Sports',
        location: 'Beach Side Drive',
        sports: ['Volleyball', 'Cricket'],
        pricePerHour: 1100,
        rating: 4.5,
        ownerId: 'u4',
        image: 'https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?w=800&q=80',
        amenities: ['Sand Court', 'Showers', 'Cafe'],
        description: 'Beach vibes with competitive sports facilities.'
    }
];

export const MOCK_BOOKINGS: Booking[] = [
    {
        id: 'b1',
        turfId: 't1',
        userId: 'u1',
        date: '2023-10-25',
        timeSlot: '18:00 - 19:00',
        status: 'confirmed',
        price: 1200
    },
    {
        id: 'b2',
        turfId: 't1',
        userId: 'u1',
        date: '2023-10-28',
        timeSlot: '20:00 - 21:00',
        status: 'pending',
        price: 1200
    }
];

export const MOCK_STATS: PlayerStats = {
    matchesPlayed: 42,
    goalsScored: 28,
    manOfTheMatch: 5,
    winRate: 65
};
