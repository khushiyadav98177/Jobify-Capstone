import mongoose from 'mongoose';
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['candidate', 'recruiter', 'admin'], default: 'candidate' },
  isActive: { type: Boolean, default: true },
  profile: {
    headline: { type: String, maxlength: 120, default: '' },
    skills: { type: [String], default: [] },
    location: { type: String, default: '' },
    bio: { type: String, maxlength: 1000, default: '' },
    linkedin: { type: String, default: '' },
    github: { type: String, default: '' }
  }
}, { timestamps: true });
export default mongoose.model('User', userSchema);
