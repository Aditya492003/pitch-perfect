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
    turfName?: string; // Appended when fetched by owner
}

export interface PlayerStats {
    matchesPlayed: number;
    goalsScored: number;
    manOfTheMatch: number;
    winRate: number;
}

// Mock Data (Reset to empty to use DB going forward)
export const MOCK_USERS: User[] = [];

export const MOCK_TURFS: Turf[] = [];

export const MOCK_BOOKINGS: Booking[] = [];

export const MOCK_STATS: PlayerStats = {
    matchesPlayed: 0,
    goalsScored: 0,
    manOfTheMatch: 0,
    winRate: 0
};
