const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  _id: { type: String, required: true }, // Clerk User ID
  email: { type: String, required: true },
  firstName: { type: String, default: '' },
  lastName: { type: String, default: '' },
  role: { type: String, enum: ['player', 'owner', 'manager'], default: 'player' },
  avatar: { type: String, default: '' },
  position: { type: String, default: '' },
  bio: { type: String, default: '' }
}, {
  timestamps: true,
  _id: false
});

module.exports = mongoose.models.User || mongoose.model('User', UserSchema);
