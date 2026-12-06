import { Router } from 'express';
import User from '../models/User.js';
import { protect, allowRoles } from '../middleware/auth.js';
const router = Router();
router.put('/profile', protect, async (req, res, next) => {
  try {
    const { headline, skills, location, bio, linkedin, github } = req.body;
    const profile = {};
    if (headline !== undefined) profile.headline = headline;
    if (skills !== undefined) profile.skills = Array.isArray(skills) ? skills : String(skills).split(',').map(s => s.trim()).filter(Boolean);
    if (location !== undefined) profile.location = location;
    if (bio !== undefined) profile.bio = bio;
    if (linkedin !== undefined) profile.linkedin = linkedin;
    if (github !== undefined) profile.github = github;
    const user = await User.findByIdAndUpdate(req.user._id, { $set: Object.fromEntries(Object.entries(profile).map(([k,v]) => [`profile.${k}`,v])) }, { new: true, runValidators: true });
    res.json({ user: { id: user._id, name: user.name, email: user.email, role: user.role, profile: user.profile } });
  } catch (e) { next(e); }
});
router.get('/', protect, allowRoles('admin'), async (_req, res, next) => {
  try { const users = await User.find().select('name email role isActive createdAt').sort({ createdAt: -1 }); res.json({ users }); }
  catch (e) { next(e); }
});
router.patch('/:id/deactivate', protect, allowRoles('admin'), async (req, res, next) => {
  try {
    if (String(req.user._id) === req.params.id) return res.status(400).json({ message: 'You cannot deactivate your own admin account' });
    const user = await User.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true }).select('name email role isActive');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user });
  } catch (e) { next(e); }
});
export default router;
