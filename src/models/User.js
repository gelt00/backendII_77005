import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  first_name: { type: String, required: true, trim: true },
  last_name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  age: { type: Number, default: 18, min: 1 },
  password: { type: String, default: null },
  githubId: { type: String, default: null, index: true },
  provider: { type: String, default: 'local', enum: ['local', 'github'] },
  cart: { type: mongoose.Schema.Types.ObjectId, ref: 'carts', default: null },
  role: {
    type: String,
    default: 'user',
    enum: ['user', 'premium', 'admin']
  },
  last_login_at: { type: Date, default: null },
  last_activity_at: { type: Date, default: null },
  session_expires_at: { type: Date, default: null }
}, { timestamps: true });

export default mongoose.model('users', userSchema);
