const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true,
    minlength: 2, maxlength: 80 },
  email: { type: String, required: true, unique: true,
    trim: true, lowercase: true, maxlength: 254,
    match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  password: { type: String, required: true, select: false }
}, { timestamps: true, collection: 'users' });

module.exports = mongoose.model('User', userSchema);
