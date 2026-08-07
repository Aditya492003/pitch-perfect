const mongoose = require('mongoose');

const MatchSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  teamId: { type: String, required: true, ref: 'Team' },
  opponent: { type: String, required: true },
  result: { type: String, default: null },
  score: { type: String, default: null },
  date: { type: Date, default: Date.now }
}, {
  timestamps: true
});

module.exports = mongoose.models.Match || mongoose.model('Match', MatchSchema);
