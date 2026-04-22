import mongoose from 'mongoose';

const gigSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: { type: String, default: 'general', index: true },
    skills: { type: [String], default: [], index: true },
    price: { type: Number, required: true, min: 1 },
    deliveryDays: { type: Number, required: true, min: 1 },
    images: { type: [String], default: [] },
    status: {
      type: String,
      enum: ['active', 'paused', 'removed'],
      default: 'active',
      index: true,
    },
    ratingAvg: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
    ordersCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

gigSchema.index({ title: 'text', description: 'text', skills: 'text' });

export default mongoose.model('Gig', gigSchema);
