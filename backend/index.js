const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { ClerkExpressRequireAuth, clerkClient } = require('@clerk/clerk-sdk-node');
const { neon } = require('@neondatabase/serverless');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure uploads directory exists
const uploadsDir = process.env.VERCEL ? path.join('/tmp', 'uploads') : path.join(__dirname, 'uploads');
try {
    if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
    }
} catch (err) {
    console.log('Notice: Uploads directory handling for serverless environment');
}

// Configure Multer storage
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadsDir)
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname))
    }
});
const upload = multer({ storage: storage });

const app = express();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

// Middleware
const corsOptions = {
  origin: function (origin, callback) {
    // Allow all origins (including Vercel preview URLs)
    callback(null, true);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-requested-with'],
};
app.use(cors(corsOptions));
// Handle preflight OPTIONS requests explicitly
app.options('*', cors(corsOptions));
app.use(express.json());
// Serve static files from the uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Initialize Neon DB connection
const sql = process.env.DATABASE_URL ? neon(process.env.DATABASE_URL) : null;

// Database Auto-Migration Helper
let isDbInitialized = false;
let dbInitPromise = null;

async function ensureDbInitialized() {
  if (isDbInitialized || !sql) return;
  if (dbInitPromise) return dbInitPromise;

  dbInitPromise = (async () => {
    try {
      console.log('Ensuring database schema exists...');
      await sql`
        CREATE TABLE IF NOT EXISTS users (
          id VARCHAR(255) PRIMARY KEY,
          email VARCHAR(255) NOT NULL,
          first_name VARCHAR(255),
          last_name VARCHAR(255),
          role VARCHAR(50) NOT NULL DEFAULT 'player',
          avatar TEXT,
          position VARCHAR(50),
          bio TEXT,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        )
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS venues (
          id VARCHAR(255) PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          location VARCHAR(255) NOT NULL,
          sports TEXT[] NOT NULL DEFAULT '{}',
          price_per_hour INTEGER NOT NULL DEFAULT 0,
          rating NUMERIC(3,2) DEFAULT 0,
          image TEXT DEFAULT '',
          owner_id VARCHAR(255) REFERENCES users(id),
          amenities TEXT[] DEFAULT '{}',
          description TEXT DEFAULT '',
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        )
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS bookings (
          id VARCHAR(255) PRIMARY KEY,
          turf_id VARCHAR(255) REFERENCES venues(id),
          user_id VARCHAR(255) REFERENCES users(id),
          date VARCHAR(50) NOT NULL,
          time_slot VARCHAR(50) NOT NULL,
          status VARCHAR(50) DEFAULT 'confirmed',
          price INTEGER NOT NULL DEFAULT 0,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        )
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS teams (
          id VARCHAR(255) PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          manager_id VARCHAR(255) REFERENCES users(id),
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        )
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS team_members (
          team_id VARCHAR(255) REFERENCES teams(id),
          user_id VARCHAR(255) REFERENCES users(id),
          joined_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          PRIMARY KEY (team_id, user_id)
        )
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS matches (
          id VARCHAR(255) PRIMARY KEY,
          team_id VARCHAR(255) REFERENCES teams(id),
          opponent VARCHAR(255) NOT NULL,
          result VARCHAR(50),
          date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        )
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS match_events (
          id VARCHAR(255) PRIMARY KEY,
          match_id VARCHAR(255) REFERENCES matches(id),
          player_id VARCHAR(255) REFERENCES users(id),
          event_type VARCHAR(50) NOT NULL,
          minute INTEGER,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        )
      `;

      isDbInitialized = true;
      console.log('Database schema verified/initialized successfully!');
    } catch (err) {
      console.error('Error auto-initializing database schema:', err);
    } finally {
      dbInitPromise = null;
    }
  })();

  return dbInitPromise;
}

// Auto-initialize DB on requests
app.use(async (req, res, next) => {
  if (!isDbInitialized && sql) {
    await ensureDbInitialized();
  }
  next();
});

// Public Route (No auth required)
app.get('/api/public', (req, res) => {
  res.json({ message: 'Hello from public API!' });
});

// Image Upload Route
app.post('/api/upload', ClerkExpressRequireAuth(), upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' });
    }
    const imageUrl = `/uploads/${req.file.filename}`;
    res.json({ url: imageUrl });
  } catch (error) {
    console.error('Error uploading image:', error);
    res.status(500).json({ error: error.message || 'Failed to upload image' });
  }
});

// Protected Route (Requires Clerk auth)
app.get('/api/protected', ClerkExpressRequireAuth(), (req, res) => {
  res.json({ 
    message: 'Hello from protected API!',
    userId: req.auth.userId
  });
});

// Example DB Route: Get all venues
app.get('/api/venues', async (req, res) => {
  try {
    if (!sql) return res.status(500).json({ error: 'DATABASE_URL is not configured in environment variables' });
    const venues = await sql`SELECT 
      id, name, location, sports, price_per_hour as "pricePerHour", 
      rating, image, owner_id as "ownerId", amenities, description 
    FROM venues ORDER BY created_at DESC`;
    res.json(venues);
  } catch (error) {
    console.error('Error fetching venues:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
});

// GET venues by owner
app.get('/api/venues/owner', ClerkExpressRequireAuth(), async (req, res) => {
  try {
    if (!sql) return res.status(500).json({ error: 'DATABASE_URL is not configured in environment variables' });
    const ownerId = req.auth.userId;
    console.log("Fetching venues for owner:", ownerId);
    
    const venues = await sql`SELECT 
      id, name, location, sports, price_per_hour as "pricePerHour",
      rating, image, owner_id as "ownerId", amenities, description
    FROM venues WHERE owner_id = ${ownerId} ORDER BY created_at DESC`;
    
    console.log("Returned venues:", venues.length);
    res.json(venues);
  } catch (error) {
    console.error('Error fetching owner venues:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
});

// GET single venue
app.get('/api/venues/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const venues = await sql`SELECT 
      id, name, location, sports, price_per_hour as "pricePerHour",
      rating, image, owner_id as "ownerId", amenities, description
    FROM venues WHERE id = ${id}`;
    
    if (venues.length === 0) return res.status(404).json({ error: 'Venue not found' });
    res.json(venues[0]);
  } catch (error) {
    console.error('Error fetching venue:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});


// POST new venue
app.post('/api/venues', ClerkExpressRequireAuth(), async (req, res) => {
  try {
    const { id, name, location, sports, pricePerHour, image, amenities, description } = req.body;
    const ownerId = req.auth.userId;

    await sql`
      INSERT INTO venues (id, name, location, sports, price_per_hour, image, owner_id, amenities, description)
      VALUES (${id}, ${name}, ${location}, ${sports || []}, ${pricePerHour}, ${image || ''}, ${ownerId}, ${amenities || []}, ${description || ''})
    `;
    res.json({ success: true, id });
  } catch (error) {
    console.error('Error creating venue:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Global Error Handler for Clerk
app.post('/api/user/role', ClerkExpressRequireAuth(), async (req, res) => {
  try {
    const { role, position, bio, teamName } = req.body;
    if (role !== 'player' && role !== 'owner' && role !== 'manager') {
      return res.status(400).json({ error: 'Invalid role' });
    }

    const userId = req.auth.userId;
    
    // Update user metadata in Clerk
    await clerkClient.users.updateUserMetadata(userId, {
      publicMetadata: { role }
    });

    // Create or update user in Neon DB
    const user = await clerkClient.users.getUser(userId);
    const email = user.emailAddresses[0]?.emailAddress || '';
    const firstName = user.firstName || '';
    const lastName = user.lastName || '';

    await sql`
      INSERT INTO users (id, email, first_name, last_name, role, position, bio)
      VALUES (${userId}, ${email}, ${firstName}, ${lastName}, ${role}, ${position || null}, ${bio || null})
      ON CONFLICT (id) DO UPDATE SET 
        role = EXCLUDED.role,
        position = EXCLUDED.position,
        bio = EXCLUDED.bio
    `;

    if (role === 'manager' && teamName) {
      const teamId = 'team_' + Date.now();
      await sql`
        INSERT INTO teams (id, name, manager_id)
        VALUES (${teamId}, ${teamName}, ${userId})
      `;
    }

    res.json({ success: true, role });
  } catch (error) {
    console.error('Error assigning role:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ================= BOOKINGS =================

// Create Booking
app.post('/api/bookings', ClerkExpressRequireAuth(), async (req, res) => {
  try {
    const { turfId, date, timeSlot, price } = req.body;
    const userId = req.auth.userId;
    const bookingId = 'b_' + Date.now();

    await sql`
      INSERT INTO bookings (id, turf_id, user_id, date, time_slot, status, price)
      VALUES (${bookingId}, ${turfId}, ${userId}, ${date}, ${timeSlot}, 'confirmed', ${price})
    `;
    res.json({ success: true, bookingId });
  } catch (error) {
    console.error('Error creating booking:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET Bookings for Player
app.get('/api/bookings/player', ClerkExpressRequireAuth(), async (req, res) => {
  try {
    if (!sql) return res.status(500).json({ error: 'DATABASE_URL is not configured in environment variables' });
    const userId = req.auth.userId;
    const bookings = await sql`
      SELECT b.id, b.turf_id as "turfId", b.user_id as "userId", b.date, b.time_slot as "timeSlot", b.status, b.price
      FROM bookings b
      WHERE b.user_id = ${userId}
      ORDER BY b.created_at DESC
    `;
    res.json(bookings);
  } catch (error) {
    console.error('Error fetching player bookings:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
});

// GET Bookings for Owner
app.get('/api/bookings/owner', ClerkExpressRequireAuth(), async (req, res) => {
  try {
    if (!sql) return res.status(500).json({ error: 'DATABASE_URL is not configured in environment variables' });
    const ownerId = req.auth.userId;
    // Join bookings with venues to only get bookings for venues owned by this owner
    const bookings = await sql`
      SELECT b.id, b.turf_id as "turfId", b.user_id as "userId", b.date, b.time_slot as "timeSlot", b.status, b.price, v.name as "turfName"
      FROM bookings b
      JOIN venues v ON b.turf_id = v.id
      WHERE v.owner_id = ${ownerId}
      ORDER BY b.created_at DESC
    `;
    res.json(bookings);
  } catch (error) {
    console.error('Error fetching owner bookings:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
});

// Stripe Checkout Session
app.post('/api/create-checkout-session', ClerkExpressRequireAuth(), async (req, res) => {
  try {
    const { turfId, turfName, price, slotDate, slotTime } = req.body;

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: `Booking: ${turfName}`,
              description: `Slot: ${slotDate} at ${slotTime}`,
            },
            unit_amount: price * 100, // Stripe expects cents
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/player/dashboard?success=true`,
      cancel_url: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/turfs/${turfId}?canceled=true`,
    });

    res.json({ id: session.id, url: session.url });
  } catch (error) {
    console.error('Error creating checkout session:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// ================= MANAGER & TEAMS =================

// GET Players in Manager's Team
app.get('/api/teams/squad', ClerkExpressRequireAuth(), async (req, res) => {
  try {
    const managerId = req.auth.userId;
    // Find manager's team
    const teams = await sql`SELECT id, name FROM teams WHERE manager_id = ${managerId}`;
    if (teams.length === 0) return res.status(404).json({ error: 'Team not found' });
    const teamId = teams[0].id;

    // Fetch players in that team
    const squad = await sql`
      SELECT u.id, u.first_name as "firstName", u.last_name as "lastName", u.position, tm.joined_at as "joinedAt"
      FROM team_members tm
      JOIN users u ON tm.user_id = u.id
      WHERE tm.team_id = ${teamId}
      ORDER BY tm.joined_at DESC
    `;
    res.json({ team: teams[0], squad });
  } catch (error) {
    console.error('Error fetching squad:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET Search Players
app.get('/api/users/search', ClerkExpressRequireAuth(), async (req, res) => {
  try {
    const query = req.query.q || '';
    if (!query) return res.json([]);
    
    // Search by first name or last name
    const searchPattern = `%${query}%`;
    const users = await sql`
      SELECT id, first_name as "firstName", last_name as "lastName", position, email
      FROM users
      WHERE role = 'player' AND (first_name ILIKE ${searchPattern} OR last_name ILIKE ${searchPattern} OR email ILIKE ${searchPattern})
      LIMIT 10
    `;
    res.json(users);
  } catch (error) {
    console.error('Error searching players:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST Add Player to Team
app.post('/api/teams/add-player', ClerkExpressRequireAuth(), async (req, res) => {
  try {
    const managerId = req.auth.userId;
    const { playerId } = req.body;

    const teams = await sql`SELECT id FROM teams WHERE manager_id = ${managerId}`;
    if (teams.length === 0) return res.status(404).json({ error: 'Team not found' });
    const teamId = teams[0].id;

    await sql`
      INSERT INTO team_members (team_id, user_id)
      VALUES (${teamId}, ${playerId})
      ON CONFLICT (team_id, user_id) DO NOTHING
    `;
    res.json({ success: true });
  } catch (error) {
    console.error('Error adding player:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST Remove Player from Team
app.post('/api/teams/remove-player', ClerkExpressRequireAuth(), async (req, res) => {
  try {
    const managerId = req.auth.userId;
    const { playerId } = req.body;

    const teams = await sql`SELECT id FROM teams WHERE manager_id = ${managerId}`;
    if (teams.length === 0) return res.status(404).json({ error: 'Team not found' });
    const teamId = teams[0].id;

    await sql`
      DELETE FROM team_members
      WHERE team_id = ${teamId} AND user_id = ${playerId}
    `;
    res.json({ success: true });
  } catch (error) {
    console.error('Error removing player:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ================= MATCHES & EVENTS =================

// GET Matches for Manager's Team
app.get('/api/matches', ClerkExpressRequireAuth(), async (req, res) => {
  try {
    const managerId = req.auth.userId;
    const teams = await sql`SELECT id FROM teams WHERE manager_id = ${managerId}`;
    if (teams.length === 0) return res.json([]);
    const teamId = teams[0].id;

    const matchesList = await sql`
      SELECT id, opponent, result, date, score
      FROM matches
      WHERE team_id = ${teamId}
      ORDER BY date DESC
    `;
    res.json(matchesList);
  } catch (error) {
    console.error('Error fetching matches:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST Create Match
app.post('/api/matches', ClerkExpressRequireAuth(), async (req, res) => {
  try {
    const managerId = req.auth.userId;
    const { opponent, result, date, score } = req.body;

    const teams = await sql`SELECT id FROM teams WHERE manager_id = ${managerId}`;
    if (teams.length === 0) return res.status(404).json({ error: 'Team not found' });
    const teamId = teams[0].id;
    const matchId = 'm_' + Date.now();

    await sql`
      INSERT INTO matches (id, team_id, opponent, result, date, score)
      VALUES (${matchId}, ${teamId}, ${opponent}, ${result}, ${date || new Date().toISOString()}, ${score || null})
    `;
    res.json({ success: true, matchId });
  } catch (error) {
    console.error('Error creating match:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST Log Match Event
app.post('/api/matches/events', ClerkExpressRequireAuth(), async (req, res) => {
  try {
    const { matchId, playerId, eventType, minute, quantity } = req.body;

    // Basic validation
    if (!['goal', 'assist', 'save'].includes(eventType)) {
      return res.status(400).json({ error: 'Invalid event type' });
    }

    const qty = quantity ? parseInt(quantity) : 1;
    let baseTime = Date.now();

    // Loop to insert multiple events (e.g. 3 goals)
    for (let i = 0; i < qty; i++) {
        const eventId = 'ev_' + (baseTime + i) + Math.floor(Math.random() * 1000);
        await sql`
          INSERT INTO match_events (id, match_id, player_id, event_type, minute)
          VALUES (${eventId}, ${matchId}, ${playerId}, ${eventType}, ${minute || null})
        `;
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Error logging event:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET Fetch Player Dynamic Stats
app.get('/api/stats/player', ClerkExpressRequireAuth(), async (req, res) => {
  try {
    if (!sql) return res.status(500).json({ error: 'DATABASE_URL is not configured in environment variables' });
    const userId = req.auth.userId;
    const userResult = await sql`SELECT id, first_name as "firstName" FROM users WHERE id = ${userId}`;
    if (userResult.length === 0) {
      // Default stats for new user before profile/stats creation
      return res.json({
        teamName: null,
        matchesPlayed: 0,
        goals: 0,
        assists: 0,
        saves: 0,
        wins: 0,
        winRate: 0
      });
    }

    // Identify which team the player belongs to (if any)
    const teamResult = await sql`
      SELECT t.id, t.name as "teamName"
      FROM team_members tm
      JOIN teams t ON tm.team_id = t.id
      WHERE tm.user_id = ${userId}
      LIMIT 1
    `;
    const team = teamResult.length > 0 ? teamResult[0] : null;

    // Calculate aggregated stats using match_events
    const eventStats = await sql`
      SELECT event_type, COUNT(*) as count
      FROM match_events
      WHERE player_id = ${userId}
      GROUP BY event_type
    `;

    let goals = 0, assists = 0, saves = 0;
    eventStats.forEach(stat => {
      if (stat.event_type === 'goal') goals = parseInt(stat.count);
      if (stat.event_type === 'assist') assists = parseInt(stat.count);
      if (stat.event_type === 'save') saves = parseInt(stat.count);
    });

    let matchesPlayed = 0;
    let wins = 0;
    let winRate = 0;

    if (team) {
      const matchStats = await sql`
        SELECT result, COUNT(*) as count
        FROM matches
        WHERE team_id = ${team.id}
        GROUP BY result
      `;
      matchStats.forEach(stat => {
        const c = parseInt(stat.count);
        matchesPlayed += c;
        if (stat.result === 'win') wins += c;
      });
      if (matchesPlayed > 0) {
        winRate = Math.round((wins / matchesPlayed) * 100);
      }
    }

    res.json({
      teamName: team ? team.teamName : null,
      matchesPlayed,
      goals,
      assists,
      saves,
      wins,
      winRate
    });

  } catch (error) {
    console.error('Error fetching player stats:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
});

// Global Error Handler for Clerk
app.use((err, req, res, next) => {
  console.error(err.stack);
  if (err.message === 'Unauthenticated') {
    return res.status(401).json({ error: 'Unauthenticated' });
  }
  res.status(500).send('Something broke!');
});

const PORT = process.env.PORT || 5000;
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}

module.exports = app;

