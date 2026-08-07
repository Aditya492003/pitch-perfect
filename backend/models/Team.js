const mongoose = require('mongoose');

const TeamSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  managerId: { type: String, required: true, ref: 'User' }
}, {
  timestamps: true
});

module.exports = mongoose.models.Team || mongoose.model('Team', TeamSchema);
