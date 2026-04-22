import User from '../models/User.js';
import VerificationRequest from '../models/VerificationRequest.js';
import { httpErr } from '../middleware/error.js';
import { publicUrlFor } from '../utils/upload.js';

export async function getProfile(req, res, next) {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return next(httpErr(404, 'User not found'));
    res.json({ user: user.toPublic() });
  } catch (err) {
    next(err);
  }
}

export async function updateMe(req, res, next) {
  try {
    const allowed = ['name', 'university', 'skills', 'portfolio', 'bio', 'avatarUrl'];
    const patch = {};
    for (const k of allowed) if (k in (req.body || {})) patch[k] = req.body[k];
    // SRS: email cannot be changed after verification
    const user = await User.findByIdAndUpdate(req.user._id, patch, { new: true });
    res.json({ user: user.toPublic() });
  } catch (err) {
    next(err);
  }
}

export async function uploadVerification(req, res, next) {
  try {
    if (req.user.role !== 'student')
      return next(httpErr(403, 'Only students can request verification'));
    if (!req.file) return next(httpErr(400, 'ID card file required'));
    const url = publicUrlFor(req.file.filename);
    await User.findByIdAndUpdate(req.user._id, {
      idCardUrl: url,
      verificationStatus: 'pending',
    });
    const request = await VerificationRequest.create({
      student: req.user._id,
      idCardUrl: url,
      note: req.body?.note || '',
    });
    res.status(201).json({ message: 'Verification request submitted', request });
  } catch (err) {
    next(err);
  }
}

export async function searchFreelancers(req, res, next) {
  try {
    const {
      q = '',
      skill = '',
      minRating = 0,
      sort = 'rating',
      page = 1,
      limit = 20,
    } = req.query;

    const filter = { role: 'student', status: 'active' };
    if (q) filter.$or = [{ name: new RegExp(q, 'i') }, { university: new RegExp(q, 'i') }];
    if (skill) filter.skills = { $in: String(skill).split(',').map((s) => s.trim()) };
    if (Number(minRating) > 0) filter.ratingAvg = { $gte: Number(minRating) };

    const sortMap = {
      rating: { ratingAvg: -1, ratingCount: -1 },
      recent: { createdAt: -1 },
    };

    const lim = Math.min(parseInt(limit, 10) || 20, 100);
    const skip = (Math.max(parseInt(page, 10) || 1, 1) - 1) * lim;

    const [items, total] = await Promise.all([
      User.find(filter)
        .select('name email university skills bio avatarUrl ratingAvg ratingCount verificationStatus')
        .sort(sortMap[sort] || sortMap.rating)
        .skip(skip)
        .limit(lim),
      User.countDocuments(filter),
    ]);

    res.json({ items, total, page: Number(page), limit: lim });
  } catch (err) {
    next(err);
  }
}
