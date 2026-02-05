const mongoose = require('mongoose');

const ContentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    summary: { type: String, trim: true },
    status: { type: String, enum: ['published', 'draft', 'archived'], default: 'draft' },
    category: { type: String, trim: true },
    tags: [{ type: String }],
    views: { type: Number, default: 0 },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Content', ContentSchema);
