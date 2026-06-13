require('dotenv').config();
const { neon } = require('@neondatabase/serverless');
const fs = require('fs');

const sql = neon(process.env.DATABASE_URL);

async function testQuery() {
  const venues = await sql`SELECT 
      id, name, location, sports, price_per_hour as "pricePerHour",
      rating, image, owner_id as "ownerId", amenities, description
    FROM venues`;
  fs.writeFileSync('out-query.json', JSON.stringify(venues, null, 2));
  process.exit(0);
}

testQuery();
