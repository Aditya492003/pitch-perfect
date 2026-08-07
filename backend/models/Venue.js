const mongoose = require('mongoose');

const VenueSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  location: { type: String, required: true },
  sports: { type: [String], default: [] },
  pricePerHour: { type: Number, required: true, default: 0 },
  rating: { type: Number, default: 0 },
  image: { type: String, default: '' },
  ownerId: { type: String, required: true, ref: 'User' },
  amenities: { type: [String], default: [] },
  description: { type: String, default: '' }
}, {
  timestamps: true
});

module.exports = mongoose.models.Venue || mongoose.model('Venue', VenueSchema);
