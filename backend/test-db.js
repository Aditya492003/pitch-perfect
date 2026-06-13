require('dotenv').config();
const { neon } = require('@neondatabase/serverless');

const sql = neon(process.env.DATABASE_URL);

async function testFetch() {
  try {
    const venues = await sql`SELECT * FROM venues`;
    require('fs').writeFileSync('out.json', JSON.stringify(venues, null, 2));
    process.exit(0);
  } catch (e) {
    console.error(e);
    process.exit(1);
  }
}

testFetch();
