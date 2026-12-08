import mongoose from 'mongoose';

const ProductSchema = new mongoose.Schema(
  {
    title: String,
    description: String,
    price: Number,
    images: [String],
    categories: [String],
    brand: String,
    ratingAvg: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
    stock: { type: Number, default: 0 },
    attributes: { color: String, size: String, tags: [String] }
  },
  { timestamps: true }
);

ProductSchema.index({ title: 'text', description: 'text', 'attributes.tags': 'text' });

export default mongoose.model('Product', ProductSchema);
