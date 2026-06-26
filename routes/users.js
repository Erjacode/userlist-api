const express = require('express');
const router = express.Router();
const User = require('../models/User');

// GET /api/users — Get all users
router.get('/', async (req, res) => {
  try {
    const users = await User.find();
    res.status(200).json({ success: true, count: users.length, data: users });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

// GET /api/users/user/:id — Get a single user by id
router.get('/user/:id', async (req, res) => {
  const userId = Number(req.params.id);

  if (isNaN(userId)) {
    return res.status(400).json({ success: false, message: 'ID must be a number' });
  }

  try {
    const user = await User.findOne({ id: userId });
    if (!user) {
      return res.status(404).json({ success: false, message: `No user found with id ${userId}` });
    }
    res.status(200).json({ success: true, data: user });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

// POST /api/users/newuser — Create a new user
router.post('/newuser', async (req, res) => {
  const { id, email, username } = req.body;

  if (id === undefined || !email) {
    return res.status(400).json({ success: false, message: 'id and email are required fields' });
  }

  try {
    const existing = await User.findOne({ id });
    if (existing) {
      return res.status(409).json({ success: false, message: `User with id ${id} already exists` });
    }

    const user = await User.create({ id, email, username });
    res.status(201).json({ success: true, message: 'User created', data: user });
  } catch (err) {
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: 'Validation error', errors: messages });
    }
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

// PUT /api/users/modify/:id — Update a user's username (and optionally email)
router.put('/modify/:id', async (req, res) => {
  const userId = Number(req.params.id);

  if (isNaN(userId)) {
    return res.status(400).json({ success: false, message: 'ID must be a number' });
  }

  const { username, email } = req.body;

  if (!username && !email) {
    return res.status(400).json({ success: false, message: 'Provide at least one field to update (username or email)' });
  }

  const updates = {};
  if (username) updates.username = username;
  if (email) updates.email = email;

  try {
    const user = await User.findOneAndUpdate(
      { id: userId },
      updates,
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({ success: false, message: `No user found with id ${userId}` });
    }

    res.status(200).json({ success: true, message: 'User updated', data: user });
  } catch (err) {
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: 'Validation error', errors: messages });
    }
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

// DELETE /user/delete/:id — Delete a user by id
router.delete('/delete/:id', async (req, res) => {
  const userId = Number(req.params.id);

  if (isNaN(userId)) {
    return res.status(400).json({ success: false, message: 'ID must be a number' });
  }

  try {
    const user = await User.findOneAndDelete({ id: userId });

    if (!user) {
      return res.status(404).json({ success: false, message: `No user found with id ${userId}` });
    }

    res.status(200).json({ success: true, message: `User with id ${userId} deleted`, data: user });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

// GET /api/getrandomuser — Get a random user (optional bonus)
router.get('/getrandomuser', async (req, res) => {
  try {
    const count = await User.countDocuments();
    if (count === 0) {
      return res.status(404).json({ success: false, message: 'No users in the database' });
    }
    const randomIndex = Math.floor(Math.random() * count);
    const user = await User.findOne().skip(randomIndex);
    res.status(200).json({ success: true, data: user });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

module.exports = router;
