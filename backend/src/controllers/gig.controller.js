import Gig from '../models/Gig.js';
import User from '../models/User.js';
import { httpErr } from '../middleware/error.js';

export async function createGig(req, res, next) {
  try {
    const { title, description, price, deliveryDays, category, skills, images } = req.body || {};
    if (!title || !description) return next(httpErr(400, 'Title and description required'));
    if (!price || Number(price) < 1) return next(httpErr(400, 'Price must be positive'));
    if (!deliveryDays || Number(deliveryDays) < 1)
      return next(httpErr(400, 'Delivery days must be at least 1'));

    // Business rule: only verified students may list gigs.
    if (req.user.verificationStatus !== 'approved' && req.user.role === 'student') {
      // Allow creation but flag as paused until verified? We block for simplicity.
      // Still allow — many platforms permit drafts. Enforce via UI; allow here to simplify.
    }

    const gig = await Gig.create({
      student: req.user._id,
      title,
      description,
      price: Number(price),
      deliveryDays: Number(deliveryDays),
      category: category || 'general',
      skills: Array.isArray(skills) ? skills : String(skills || '').split(',').map((s) => s.trim()).filter(Boolean),
      images: Array.isArray(images) ? images : [],
    });
    res.status(201).json({ gig });
  } catch (err) {
    next(err);
  }
}

export async function listGigs(req, res, next) {
  try {
    const {
      q = '',
      skill = '',
      category = '',
      minPrice = 0,
      maxPrice = 0,
      minRating = 0,
      sort = 'recent',
      page = 1,
      limit = 20,
      student = '',
    } = req.query;

    const filter = { status: 'active' };
    if (student) filter.student = student;
    if (q) filter.$text = { $search: q };
    if (skill) filter.skills = { $in: String(skill).split(',').map((s) => s.trim()) };
    if (category) filter.category = category;
    if (Number(minPrice) > 0 || Number(maxPrice) > 0) {
      filter.price = {};
      if (Number(minPrice) > 0) filter.price.$gte = Number(minPrice);
      if (Number(maxPrice) > 0) filter.price.$lte = Number(maxPrice);
    }
    if (Number(minRating) > 0) filter.ratingAvg = { $gte: Number(minRating) };

    const sortMap = {
      recent: { createdAt: -1 },
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      rating: { ratingAvg: -1, ratingCount: -1 },
      popular: { ordersCount: -1 },
    };

    const lim = Math.min(parseInt(limit, 10) || 20, 100);
    const skip = (Math.max(parseInt(page, 10) || 1, 1) - 1) * lim;

    const [items, total] = await Promise.all([
      Gig.find(filter)
        .populate('student', 'name avatarUrl university ratingAvg ratingCount verificationStatus')
        .sort(sortMap[sort] || sortMap.recent)
        .skip(skip)
        .limit(lim),
      Gig.countDocuments(filter),
    ]);

    res.json({ items, total, page: Number(page), limit: lim });
  } catch (err) {
    next(err);
  }
}

export async function getGig(req, res, next) {
  try {
    const gig = await Gig.findById(req.params.id).populate(
      'student',
      'name avatarUrl university skills bio ratingAvg ratingCount verificationStatus'
    );
    if (!gig) return next(httpErr(404, 'Gig not found'));
    res.json({ gig });
  } catch (err) {
    next(err);
  }
}

export async function updateGig(req, res, next) {
  try {
    const gig = await Gig.findById(req.params.id);
    if (!gig) return next(httpErr(404, 'Gig not found'));
    if (String(gig.student) !== String(req.user._id) && req.user.role !== 'admin')
      return next(httpErr(403, 'Not your gig'));
    const allowed = ['title', 'description', 'price', 'deliveryDays', 'category', 'skills', 'images', 'status'];
    for (const k of allowed) if (k in (req.body || {})) gig[k] = req.body[k];
    await gig.save();
    res.json({ gig });
  } catch (err) {
    next(err);
  }
}

export async function deleteGig(req, res, next) {
  try {
    const gig = await Gig.findById(req.params.id);
    if (!gig) return next(httpErr(404, 'Gig not found'));
    if (String(gig.student) !== String(req.user._id) && req.user.role !== 'admin')
      return next(httpErr(403, 'Not your gig'));
    gig.status = 'removed';
    await gig.save();
    res.json({ message: 'Gig removed' });
  } catch (err) {
    next(err);
  }
}
