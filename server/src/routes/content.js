const express = require('express');
const Content = require('../models/Content');
const { requireRole } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireRole('admin', 'manager', 'analyst'), async (_req, res) => {
  const content = await Content.find().sort({ updatedAt: -1 }).lean();
  return res.json({ content });
});

router.post('/', requireRole('admin', 'manager'), async (req, res) => {
  const { title, summary, status, category, tags } = req.body;
  if (!title) {
    return res.status(400).json({ message: 'Title is required.' });
  }
  const item = await Content.create({
    title,
    summary,
    status: status || 'draft',
    category,
    tags: tags || [],
    views: Math.floor(Math.random() * 1200)
  });
  return res.status(201).json({ content: item });
});

router.patch('/:id', requireRole('admin', 'manager'), async (req, res) => {
  const updates = req.body;
  const item = await Content.findByIdAndUpdate(req.params.id, updates, { new: true });
  if (!item) {
    return res.status(404).json({ message: 'Content not found.' });
  }
  return res.json({ content: item });
});

router.delete('/:id', requireRole('admin'), async (req, res) => {
  const item = await Content.findByIdAndDelete(req.params.id);
  if (!item) {
    return res.status(404).json({ message: 'Content not found.' });
  }
  return res.json({ message: 'Content removed.' });
});

module.exports = router;
