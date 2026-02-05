const mongoose = require('mongoose');

const OrderSchema = new mongoose.Schema(
  {
    customerName: { type: String, trim: true },
    total: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ['paid', 'refunded', 'pending'], default: 'paid' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', OrderSchema);
