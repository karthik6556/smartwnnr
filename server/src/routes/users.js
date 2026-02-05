const express = require('express');
const User = require('../models/User');
const { requireRole } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireRole('admin', 'manager'), async (req, res) => {
  const { search, status } = req.query;
  const query = {};
  if (status) {
    query.status = status;
  }
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } }
    ];
  }

  const users = await User.find(query).select('-passwordHash').sort({ createdAt: -1 }).lean();
  return res.json({ users });
});

router.patch('/:id', requireRole('admin'), async (req, res) => {
  const { role, status } = req.body;
  const updates = {};
  if (role) updates.role = role;
  if (status) updates.status = status;

  const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true });
  if (!user) {
    return res.status(404).json({ message: 'User not found.' });
  }
  return res.json({ user: user.toSafeObject() });
});

module.exports = router;
