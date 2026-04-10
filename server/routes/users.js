const express = require('express');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const router = express.Router();

// GET /api/users — get all users (for assignee dropdown)
router.get('/', protect, async (req, res) => {
  try {
    const users = await User.find({}, 'name email _id').sort({ name: 1 });
    res.json({ users });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch users' });
  }
});

module.exports = router;
