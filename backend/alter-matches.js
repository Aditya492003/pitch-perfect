require('dotenv').config();
const { neon } = require('@neondatabase/serverless');

const sql = neon(process.env.DATABASE_URL);

async function alterMatches() {
  try {
    console.log('Adding score column to matches table...');
    await sql`
      ALTER TABLE matches 
      ADD COLUMN IF NOT EXISTS score VARCHAR(50);
    `;
    console.log('Successfully altered matches table!');
    process.exit(0);
  } catch (error) {
    console.error('Error altering matches:', error);
    process.exit(1);
  }
}

alterMatches();
