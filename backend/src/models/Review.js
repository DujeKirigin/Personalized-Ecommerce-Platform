import mongoose from 'mongoose';

const ReviewSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref:'Product', required:true },
  user:    { type: mongoose.Schema.Types.ObjectId, ref:'User', required:true },
  rating:  { type: Number, min:1, max:5, required:true },
  comment: { type: String, default:'' }
}, { timestamps:true });

ReviewSchema.index({ product:1, user:1 }, { unique:true }); // 1 recenzija po useru po proizvodu

export default mongoose.model('Review', ReviewSchema);
