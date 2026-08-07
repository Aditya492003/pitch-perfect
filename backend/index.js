const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { ClerkExpressRequireAuth, clerkClient } = require('@clerk/clerk-sdk-node');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const connectDB = require('./db');
const User = require('./models/User');
const Venue = require('./models/Venue');
const Booking = require('./models/Booking');
const Team = require('./models/Team');
const TeamMember = require('./models/TeamMember');
const Match = require('./models/Match');
const MatchEvent = require('./models/MatchEvent');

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

// Bulletproof CORS Middleware for Vercel Serverless
app.use((req, res, next) => {
  const origin = req.headers.origin || '*';
  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-requested-with, X-Requested-With');
  
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  next();
});
app.use(express.json());
// Serve static files from the uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Connect to MongoDB on every request
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error('Failed to connect to MongoDB:', err);
    res.status(500).json({ error: 'Database connection failed: ' + err.message });
  }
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

// ================= VENUES =================

// Get all venues
app.get('/api/venues', async (req, res) => {
  try {
    const venues = await Venue.find({}).sort({ createdAt: -1 });
    res.json(venues);
  } catch (error) {
    console.error('Error fetching venues:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
});

// GET venues by owner
app.get('/api/venues/owner', ClerkExpressRequireAuth(), async (req, res) => {
  try {
    const ownerId = req.auth.userId;
    console.log("Fetching venues for owner:", ownerId);
    
    const venues = await Venue.find({ ownerId }).sort({ createdAt: -1 });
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
    const venue = await Venue.findOne({ id });
    
    if (!venue) return res.status(404).json({ error: 'Venue not found' });
    res.json(venue);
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

    const venue = await Venue.create({
      id,
      name,
      location,
      sports: sports || [],
      pricePerHour,
      image: image || '',
      ownerId,
      amenities: amenities || [],
      description: description || ''
    });

    res.json({ success: true, id: venue.id });
  } catch (error) {
    console.error('Error creating venue:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// User role & profile assignment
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

    // Fetch user details from Clerk
    const user = await clerkClient.users.getUser(userId);
    const email = user.emailAddresses[0]?.emailAddress || '';
    const firstName = user.firstName || '';
    const lastName = user.lastName || '';

    // Create or update user in MongoDB
    await User.findOneAndUpdate(
      { _id: userId },
      {
        email,
        firstName,
        lastName,
        role,
        position: position || '',
        bio: bio || ''
      },
      { upsert: true, new: true }
    );

    if (role === 'manager' && teamName) {
      const teamId = 'team_' + Date.now();
      await Team.create({
        id: teamId,
        name: teamName,
        managerId: userId
      });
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

    await Booking.create({
      id: bookingId,
      turfId,
      userId,
      date,
      timeSlot,
      status: 'confirmed',
      price
    });

    res.json({ success: true, bookingId });
  } catch (error) {
    console.error('Error creating booking:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET Bookings for Player
app.get('/api/bookings/player', ClerkExpressRequireAuth(), async (req, res) => {
  try {
    const userId = req.auth.userId;
    const bookings = await Booking.find({ userId }).sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error) {
    console.error('Error fetching player bookings:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
});

// GET Bookings for Owner
app.get('/api/bookings/owner', ClerkExpressRequireAuth(), async (req, res) => {
  try {
    const ownerId = req.auth.userId;
    // Find all venues owned by this user
    const ownerVenues = await Venue.find({ ownerId });
    const venueMap = new Map();
    ownerVenues.forEach(v => venueMap.set(v.id, v.name));

    const turfIds = Array.from(venueMap.keys());
    const bookings = await Booking.find({ turfId: { $in: turfIds } }).sort({ createdAt: -1 });

    const result = bookings.map(b => ({
      id: b.id,
      turfId: b.turfId,
      userId: b.userId,
      date: b.date,
      timeSlot: b.timeSlot,
      status: b.status,
      price: b.price,
      turfName: venueMap.get(b.turfId) || 'Unknown Turf'
    }));

    res.json(result);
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
    const team = await Team.findOne({ managerId });
    if (!team) return res.status(404).json({ error: 'Team not found' });

    const teamMembers = await TeamMember.find({ teamId: team.id }).sort({ joinedAt: -1 });
    const userIds = teamMembers.map(tm => tm.userId);
    const users = await User.find({ _id: { $in: userIds } });
    const userMap = new Map();
    users.forEach(u => userMap.set(u._id, u));

    const squad = teamMembers.map(tm => {
      const u = userMap.get(tm.userId) || {};
      return {
        id: tm.userId,
        firstName: u.firstName || '',
        lastName: u.lastName || '',
        position: u.position || '',
        joinedAt: tm.joinedAt
      };
    });

    res.json({ team, squad });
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
    
    const searchRegex = new RegExp(query, 'i');
    const users = await User.find({
      role: 'player',
      $or: [
        { firstName: searchRegex },
        { lastName: searchRegex },
        { email: searchRegex }
      ]
    }).limit(10);

    const result = users.map(u => ({
      id: u._id,
      firstName: u.firstName,
      lastName: u.lastName,
      position: u.position,
      email: u.email
    }));

    res.json(result);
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

    const team = await Team.findOne({ managerId });
    if (!team) return res.status(404).json({ error: 'Team not found' });

    await TeamMember.findOneAndUpdate(
      { teamId: team.id, userId: playerId },
      { teamId: team.id, userId: playerId },
      { upsert: true, new: true }
    );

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

    const team = await Team.findOne({ managerId });
    if (!team) return res.status(404).json({ error: 'Team not found' });

    await TeamMember.deleteOne({ teamId: team.id, userId: playerId });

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
    const team = await Team.findOne({ managerId });
    if (!team) return res.json([]);

    const matchesList = await Match.find({ teamId: team.id }).sort({ date: -1 });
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

    const team = await Team.findOne({ managerId });
    if (!team) return res.status(404).json({ error: 'Team not found' });
    const matchId = 'm_' + Date.now();

    await Match.create({
      id: matchId,
      teamId: team.id,
      opponent,
      result,
      date: date || new Date(),
      score: score || null
    });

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

    if (!['goal', 'assist', 'save'].includes(eventType)) {
      return res.status(400).json({ error: 'Invalid event type' });
    }

    const qty = quantity ? parseInt(quantity) : 1;
    let baseTime = Date.now();

    for (let i = 0; i < qty; i++) {
      const eventId = 'ev_' + (baseTime + i) + Math.floor(Math.random() * 1000);
      await MatchEvent.create({
        id: eventId,
        matchId,
        playerId,
        eventType,
        minute: minute || null
      });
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
    const userId = req.auth.userId;
    const user = await User.findById(userId);
    if (!user) {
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
    const teamMember = await TeamMember.findOne({ userId });
    let team = null;
    if (teamMember) {
      team = await Team.findOne({ id: teamMember.teamId });
    }

    // Aggregated stats using MatchEvent
    const matchEvents = await MatchEvent.find({ playerId: userId });
    let goals = 0, assists = 0, saves = 0;
    matchEvents.forEach(ev => {
      if (ev.eventType === 'goal') goals++;
      if (ev.eventType === 'assist') assists++;
      if (ev.eventType === 'save') saves++;
    });

    let matchesPlayed = 0;
    let wins = 0;
    let winRate = 0;

    if (team) {
      const matches = await Match.find({ teamId: team.id });
      matchesPlayed = matches.length;
      wins = matches.filter(m => m.result === 'win').length;
      if (matchesPlayed > 0) {
        winRate = Math.round((wins / matchesPlayed) * 100);
      }
    }

    res.json({
      teamName: team ? team.name : null,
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

// Global Error Handler for Clerk & internal errors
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
