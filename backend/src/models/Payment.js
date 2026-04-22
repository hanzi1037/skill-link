import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema(
  {
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, unique: true },
    client: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: 'usd' },
    provider: { type: String, default: 'stripe' },
    intentId: { type: String, default: null },
    clientSecret: { type: String, default: null },
    status: {
      type: String,
      enum: ['pending', 'in_escrow', 'released', 'refunded'],
      default: 'pending',
      index: true,
    },
    receiptNumber: { type: String, default: null, index: true },
    releasedAt: { type: Date, default: null },
    refundedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export default mongoose.model('Payment', paymentSchema);
