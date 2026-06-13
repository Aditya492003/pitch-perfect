require('dotenv').config();
const { neon } = require('@neondatabase/serverless');

const sql = neon(process.env.DATABASE_URL);

async function initBookings() {
  try {
    console.log('Creating bookings table...');
    await sql`
      CREATE TABLE IF NOT EXISTS bookings (
        id VARCHAR(255) PRIMARY KEY,
        turf_id VARCHAR(255) REFERENCES venues(id),
        user_id VARCHAR(255) REFERENCES users(id),
        date VARCHAR(50) NOT NULL,
        time_slot VARCHAR(50) NOT NULL,
        status VARCHAR(50) DEFAULT 'confirmed',
        price INTEGER NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `;

    // Optionally add a column to venues for tracking total matches? Not strictly necessary if we query bookings.

    console.log('Bookings table created successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error creating bookings table:', error);
    process.exit(1);
  }
}

initBookings();
