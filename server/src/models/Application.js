import mongoose from 'mongoose';
const applicationSchema = new mongoose.Schema({
  job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  candidate: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  coverNote: { type: String, maxlength: 1500, default: '' },
  status: { type: String, enum: ['Applied', 'Shortlisted', 'Interview', 'Rejected'], default: 'Applied' }
}, { timestamps: true });
applicationSchema.index({ job: 1, candidate: 1 }, { unique: true });
export default mongoose.model('Application', applicationSchema);
