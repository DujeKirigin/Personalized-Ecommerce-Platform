import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  email: { type:String, unique:true, required:true, lowercase:true, trim:true },
  passwordHash: { type:String, required:true },
  name: { type:String, trim:true },
  role: { type:String, enum:['user','admin'], default:'user' }
}, { timestamps:true });

export default mongoose.model('User', UserSchema);
