const mongoose = require('mongoose');

const TeamMemberSchema = new mongoose.Schema({
  teamId: { type: String, required: true, ref: 'Team' },
  userId: { type: String, required: true, ref: 'User' },
  joinedAt: { type: Date, default: Date.now }
}, {
  timestamps: true
});

TeamMemberSchema.index({ teamId: 1, userId: 1 }, { unique: true });

module.exports = mongoose.models.TeamMember || mongoose.model('TeamMember', TeamMemberSchema);
