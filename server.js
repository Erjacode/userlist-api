require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const userRoutes = require('./routes/users');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/users', userRoutes);

// Note: DELETE /user/delete/:id uses /user (not /api/users) per the lab spec
app.delete('/user/delete/:id', async (req, res) => {
  // Re-use the same handler by forwarding to the users router internally
  // We simply re-require and call the route logic via a small redirect trick
  const User = require('./models/User');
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

// GET /api/getrandomuser (root-level alias per lab spec)
app.get('/api/getrandomuser', async (req, res) => {
  const User = require('./models/User');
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

// Root health check
app.get('/', (req, res) => {
  res.json({ message: 'UserList API is running' });
});

// 404 handler for unmatched routes
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Connect to MongoDB then start server
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('Connected to MongoDB Atlas — UserList database');
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  });
