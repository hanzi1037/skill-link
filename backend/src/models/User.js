import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ['student', 'client', 'admin'],
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['active', 'deactivated', 'banned'],
      default: 'active',
      index: true,
    },
    emailVerified: { type: Boolean, default: false },
    emailVerifyToken: { type: String, default: null },
    emailVerifyExpires: { type: Date, default: null },
    passwordResetToken: { type: String, default: null },
    passwordResetExpires: { type: Date, default: null },

    // Profile fields
    university: { type: String, default: '' },
    skills: { type: [String], default: [] },
    portfolio: { type: String, default: '' },
    bio: { type: String, default: '' },
    avatarUrl: { type: String, default: '' },

    // Verification (students)
    verificationStatus: {
      type: String,
      enum: ['unverified', 'pending', 'approved', 'rejected'],
      default: 'unverified',
    },
    idCardUrl: { type: String, default: '' },

    // Ratings aggregate
    ratingAvg: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },

    // Earnings (students)
    earningsTotal: { type: Number, default: 0 },
    earningsPending: { type: Number, default: 0 },

    // 2FA (optional)
    twoFactorEnabled: { type: Boolean, default: false },
    twoFactorSecret: { type: String, default: null },
  },
  { timestamps: true }
);

userSchema.methods.setPassword = async function setPassword(plain) {
  this.passwordHash = await bcrypt.hash(plain, 10);
};

userSchema.methods.checkPassword = function checkPassword(plain) {
  return bcrypt.compare(plain, this.passwordHash);
};

userSchema.methods.toPublic = function toPublic() {
  const o = this.toObject();
  delete o.passwordHash;
  delete o.emailVerifyToken;
  delete o.emailVerifyExpires;
  delete o.passwordResetToken;
  delete o.passwordResetExpires;
  delete o.twoFactorSecret;
  return o;
};

export default mongoose.model('User', userSchema);
