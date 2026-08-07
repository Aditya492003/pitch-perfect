const mongoose = require('mongoose');

const MatchEventSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  matchId: { type: String, required: true, ref: 'Match' },
  playerId: { type: String, required: true, ref: 'User' },
  eventType: { type: String, required: true, enum: ['goal', 'assist', 'save'] },
  minute: { type: Number, default: null }
}, {
  timestamps: true
});

module.exports = mongoose.models.MatchEvent || mongoose.model('MatchEvent', MatchEventSchema);
