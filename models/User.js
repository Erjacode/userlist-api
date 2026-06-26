const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  id: {
    type: Number,
    required: [true, 'ID is required'],
    unique: true,
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
  },
  username: {
    type: String,
  },
});

module.exports = mongoose.model('User', userSchema, 'users');
