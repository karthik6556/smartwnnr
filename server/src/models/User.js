const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String },
    role: {
      type: String,
      enum: ['admin', 'manager', 'analyst', 'viewer'],
      default: 'viewer'
    },
    status: {
      type: String,
      enum: ['active', 'disabled', 'pending'],
      default: 'active'
    },
    provider: { type: String, enum: ['local', 'sso'], default: 'local' },
    ssoSub: { type: String },
    lastLogin: { type: Date },
    avatarUrl: { type: String }
  },
  { timestamps: true }
);

UserSchema.methods.toSafeObject = function () {
  const obj = this.toObject();
  delete obj.passwordHash;
  return obj;
};

UserSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.passwordHash;
    return ret;
  }
});

module.exports = mongoose.model('User', UserSchema);
