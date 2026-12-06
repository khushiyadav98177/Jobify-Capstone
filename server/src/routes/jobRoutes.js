import { Router } from 'express';
import mongoose from 'mongoose';
import Job from '../models/Job.js';
import { protect, allowRoles } from '../middleware/auth.js';
const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const filter = { isActive: true };
    if (req.query.search) filter.$or = [
      { title: { $regex: req.query.search, $options: 'i' } },
      { company: { $regex: req.query.search, $options: 'i' } },
      { skills: { $regex: req.query.search, $options: 'i' } }
    ];
    if (req.query.location) filter.location = { $regex: req.query.location, $options: 'i' };
    if (req.query.type) filter.type = req.query.type;
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = 12;
    const [jobs, total] = await Promise.all([
      Job.find(filter).populate('createdBy', 'name').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      Job.countDocuments(filter)
    ]);
    res.json({ jobs, total, page, pages: Math.ceil(total / limit) });
  } catch (e) { next(e); }
});
router.get('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid job id' });
    const job = await Job.findOne({ _id: req.params.id, isActive: true }).populate('createdBy', 'name');
    if (!job) return res.status(404).json({ message: 'Job not found' });
    res.json({ job });
  } catch (e) { next(e); }
});
router.post('/', protect, allowRoles('recruiter', 'admin'), async (req, res, next) => {
  try {
    const { title, company, description, location } = req.body;
    if (!title || !company || !description || !location) return res.status(400).json({ message: 'Title, company, description and location are required' });
    const job = await Job.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json({ job });
  } catch (e) { next(e); }
});
router.put('/:id', protect, allowRoles('recruiter', 'admin'), async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (req.user.role !== 'admin' && !job.createdBy.equals(req.user._id)) return res.status(403).json({ message: 'You can edit only your own jobs' });
    const fields = ['title', 'company', 'description', 'type', 'location', 'workplace', 'stipend', 'skills', 'deadline', 'isActive'];
    fields.forEach((field) => { if (req.body[field] !== undefined) job[field] = req.body[field]; });
    await job.save();
    res.json({ job });
  } catch (e) { next(e); }
});
router.delete('/:id', protect, allowRoles('recruiter', 'admin'), async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (req.user.role !== 'admin' && !job.createdBy.equals(req.user._id)) return res.status(403).json({ message: 'You can delete only your own jobs' });
    job.isActive = false;
    await job.save();
    res.json({ message: 'Job removed' });
  } catch (e) { next(e); }
});
export default router;
