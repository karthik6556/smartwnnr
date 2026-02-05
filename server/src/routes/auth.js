const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { authenticate, signToken } = require('../middleware/auth');

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: 'An account with that email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      passwordHash,
      role: 'viewer',
      status: 'active',
      provider: 'local'
    });

    const token = signToken({ id: user._id, role: user.role, email: user.email, name: user.name });
    return res.status(201).json({ token, user: user.toSafeObject() });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to register account.' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user || !user.passwordHash) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    if (user.status !== 'active') {
      return res.status(403).json({ message: 'Your account is not active.' });
    }

    user.lastLogin = new Date();
    await user.save();

    const token = signToken({ id: user._id, role: user.role, email: user.email, name: user.name });
    return res.json({ token, user: user.toSafeObject() });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to login.' });
  }
});

router.get('/me', authenticate, async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) {
    return res.status(404).json({ message: 'User not found.' });
  }
  return res.json({ user: user.toSafeObject() });
});

module.exports = router;
