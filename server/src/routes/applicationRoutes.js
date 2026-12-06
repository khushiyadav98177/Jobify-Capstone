import { Router } from 'express';
import mongoose from 'mongoose';
import Application from '../models/Application.js';
import Job from '../models/Job.js';
import { protect, allowRoles } from '../middleware/auth.js';
const router = Router();

router.post('/:jobId', protect, allowRoles('candidate'), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.jobId)) return res.status(400).json({ message: 'Invalid job id' });
    const job = await Job.findOne({ _id: req.params.jobId, isActive: true });
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (job.deadline && job.deadline < new Date()) return res.status(400).json({ message: 'Application deadline has passed' });
    const existing = await Application.findOne({ job: job._id, candidate: req.user._id });
    if (existing) return res.status(409).json({ message: 'You have already applied for this job' });
    const application = await Application.create({ job: job._id, candidate: req.user._id, coverNote: req.body.coverNote || '' });
    res.status(201).json({ application });
  } catch (e) { next(e); }
});
router.get('/mine', protect, allowRoles('candidate'), async (req, res, next) => {
  try {
    const applications = await Application.find({ candidate: req.user._id }).populate('job').sort({ createdAt: -1 });
    res.json({ applications });
  } catch (e) { next(e); }
});
router.get('/job/:jobId', protect, allowRoles('recruiter', 'admin'), async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (req.user.role !== 'admin' && !job.createdBy.equals(req.user._id)) return res.status(403).json({ message: 'Not your job' });
    const applications = await Application.find({ job: job._id }).populate('candidate', 'name email profile').sort({ createdAt: -1 });
    res.json({ applications });
  } catch (e) { next(e); }
});
router.patch('/:id/status', protect, allowRoles('recruiter', 'admin'), async (req, res, next) => {
  try {
    const allowed = ['Applied', 'Shortlisted', 'Interview', 'Rejected'];
    if (!allowed.includes(req.body.status)) return res.status(400).json({ message: 'Invalid application status' });
    const application = await Application.findById(req.params.id).populate('job');
    if (!application) return res.status(404).json({ message: 'Application not found' });
    if (req.user.role !== 'admin' && !application.job.createdBy.equals(req.user._id)) return res.status(403).json({ message: 'Not your applicant' });
    application.status = req.body.status;
    await application.save();
    res.json({ application });
  } catch (e) { next(e); }
});
export default router;
