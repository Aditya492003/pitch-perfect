-- Neon Database Schema for "Turfplayer" (Pitch Perfect Slots)
-- Copy and paste these commands into the SQL Editor in your Neon DB Dashboard

-- 1. Create Users Table (Synced with Clerk)
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(255) PRIMARY KEY, -- This will be the Clerk User ID
  email VARCHAR(255) UNIQUE NOT NULL,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  role VARCHAR(50) DEFAULT 'player', -- Can be 'player' or 'owner'
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Create Venues Table (For Turf Owners)
CREATE TABLE IF NOT EXISTS venues (
  id SERIAL PRIMARY KEY,
  owner_id VARCHAR(255) REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  location VARCHAR(255) NOT NULL,
  price_per_hour DECIMAL(10,2) NOT NULL,
  sports_available VARCHAR(255) NOT NULL, -- e.g., "Football, Cricket"
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Create Bookings Table (For Turf Slots)
CREATE TABLE IF NOT EXISTS bookings (
  id SERIAL PRIMARY KEY,
  venue_id INTEGER REFERENCES venues(id) ON DELETE CASCADE,
  user_id VARCHAR(255) REFERENCES users(id) ON DELETE CASCADE,
  booking_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  status VARCHAR(50) DEFAULT 'confirmed',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Note: In the future, you can also add a 'player_stats' table to track individual player statistics.
