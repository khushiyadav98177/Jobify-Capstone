import mongoose from 'mongoose';
const jobSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  company: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, required: true, maxlength: 5000 },
  type: { type: String, enum: ['Internship', 'Full-time', 'Part-time', 'Contract'], default: 'Internship' },
  location: { type: String, required: true, trim: true },
  workplace: { type: String, enum: ['Remote', 'On-site', 'Hybrid'], default: 'On-site' },
  stipend: { type: String, default: 'Not disclosed' },
  skills: { type: [String], default: [] },
  deadline: { type: Date },
  isActive: { type: Boolean, default: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });
export default mongoose.model('Job', jobSchema);
