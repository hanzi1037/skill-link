import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema(
  {
    gig: { type: mongoose.Schema.Types.ObjectId, ref: 'Gig', required: true, index: true },
    client: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true },
    amount: { type: Number, required: true, min: 1 },
    deliveryDays: { type: Number, required: true, min: 1 },
    dueAt: { type: Date, required: true },
    requirements: { type: String, default: '' },
    status: {
      type: String,
      enum: ['pending', 'in_progress', 'delivered', 'completed', 'cancelled', 'disputed'],
      default: 'pending',
      index: true,
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'in_escrow', 'released', 'refunded'],
      default: 'pending',
      index: true,
    },
    payment: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment' },
    deliveryNote: { type: String, default: '' },
    deliveredAt: { type: Date, default: null },
    completedAt: { type: Date, default: null },
    autoReleaseAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export default mongoose.model('Order', orderSchema);
