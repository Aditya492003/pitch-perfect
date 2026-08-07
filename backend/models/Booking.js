const mongoose = require('mongoose');

const BookingSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  turfId: { type: String, required: true, ref: 'Venue' },
  userId: { type: String, required: true, ref: 'User' },
  date: { type: String, required: true },
  timeSlot: { type: String, required: true },
  status: { type: String, default: 'confirmed' },
  price: { type: Number, required: true, default: 0 }
}, {
  timestamps: true
});

module.exports = mongoose.models.Booking || mongoose.model('Booking', BookingSchema);
