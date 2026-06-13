require('dotenv').config();
const { neon } = require('@neondatabase/serverless');

const sql = neon(process.env.DATABASE_URL);

async function initDB() {
  try {
    console.log('Initializing database schema...');

    // Drop tables if we ever wanted a fresh start (commented out for safety)
    // await sql`DROP TABLE IF EXISTS venues CASCADE`;
    // await sql`DROP TABLE IF EXISTS users CASCADE`;

    console.log('Creating users table...');
    await sql`
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(255) PRIMARY KEY,
        email VARCHAR(255) NOT NULL,
        first_name VARCHAR(255),
        last_name VARCHAR(255),
        role VARCHAR(50) NOT NULL,
        avatar TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `;

    console.log('Creating venues table...');
    await sql`
      CREATE TABLE IF NOT EXISTS venues (
        id VARCHAR(255) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        location VARCHAR(255) NOT NULL,
        sports TEXT[] NOT NULL,
        price_per_hour INTEGER NOT NULL,
        rating NUMERIC(3,2) DEFAULT 0,
        image TEXT,
        owner_id VARCHAR(255) REFERENCES users(id),
        amenities TEXT[],
        description TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `;

    console.log('Database schema created successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error initializing database:', error);
    process.exit(1);
  }
}

initDB();
