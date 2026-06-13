require('dotenv').config();
const { neon } = require('@neondatabase/serverless');

const sql = neon(process.env.DATABASE_URL);

async function initManagerDB() {
  try {
    console.log('Adding new columns to users table...');
    // We use a catch wrapper for ALTER TABLE because Neon/Postgres might throw if we try to add an existing column without IF NOT EXISTS on older versions,
    // but IF NOT EXISTS is supported for columns in modern Postgres.
    await sql`
      ALTER TABLE users 
      ADD COLUMN IF NOT EXISTS position VARCHAR(50),
      ADD COLUMN IF NOT EXISTS bio TEXT;
    `;

    console.log('Creating teams table...');
    await sql`
      CREATE TABLE IF NOT EXISTS teams (
        id VARCHAR(255) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        manager_id VARCHAR(255) REFERENCES users(id),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `;

    console.log('Creating team_members table...');
    await sql`
      CREATE TABLE IF NOT EXISTS team_members (
        team_id VARCHAR(255) REFERENCES teams(id),
        user_id VARCHAR(255) REFERENCES users(id),
        joined_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (team_id, user_id)
      )
    `;

    console.log('Creating matches table...');
    await sql`
      CREATE TABLE IF NOT EXISTS matches (
        id VARCHAR(255) PRIMARY KEY,
        team_id VARCHAR(255) REFERENCES teams(id),
        opponent VARCHAR(255) NOT NULL,
        result VARCHAR(50), -- 'win', 'loss', 'draw', or null if upcoming
        date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `;

    console.log('Creating match_events table...');
    await sql`
      CREATE TABLE IF NOT EXISTS match_events (
        id VARCHAR(255) PRIMARY KEY,
        match_id VARCHAR(255) REFERENCES matches(id),
        player_id VARCHAR(255) REFERENCES users(id),
        event_type VARCHAR(50) NOT NULL, -- 'goal', 'assist', 'save'
        minute INTEGER,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `;

    console.log('Manager DB schema updated successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error updating manager DB schema:', error);
    process.exit(1);
  }
}

initManagerDB();
