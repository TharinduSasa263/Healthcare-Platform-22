const mongoose = require('mongoose');

const SymptomCheckSchema = new mongoose.Schema({
  symptoms: String,
  suggestions: String,
  specialties: [String],
  date: { type: Date, default: Date.now }
});

module.exports = mongoose.model('SymptomCheck', SymptomCheckSchema);