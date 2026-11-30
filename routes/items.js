const router = require('express').Router();
const Item = require('../models/Item');
const Claim = require('../models/Claim');
const { protect } = require('../middleware/auth');

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function validate(body, partial = false) {
  const errors = [];
  const check = (k) => !partial || body[k] !== undefined;
  if (check('type') && !['lost', 'found'].includes(body.type)) errors.push('Type must be lost or found');
  if (check('title') && (!body.title || body.title.trim().length < 3)) errors.push('Item name must be at least 3 characters');
  if (check('category') && !Item.CATEGORIES.includes(body.category)) errors.push('Invalid category');
  if (check('description') && (!body.description || body.description.trim().length < 10)) errors.push('Description must be at least 10 characters');
  if (check('location') && (!body.location || !body.location.trim())) errors.push('Location is required');
  if (check('date')) {
    const d = new Date(body.date);
    if (!body.date || isNaN(d)) errors.push('A valid date is required');
    else if (d > new Date(Date.now() + 86400000)) errors.push('Date cannot be in the future');
  }
  if (body.image) {
    if (!/^data:image\/(png|jpe?g|gif|webp);base64,/.test(body.image)) errors.push('Image must be a PNG, JPG, GIF or WEBP');
    else if (body.image.length > 1500000) errors.push('Image is too large (max about 1MB)');
  }
  return errors;
}

// GET /api/items?q=&category=&location=&type=&status=&sort=newest|oldest|recent|title&limit=
router.get('/', async (req, res, next) => {
  try {
    const { q, category, location, type, status, sort, limit } = req.query;
    const filter = {};
    if (q) {
      const re = new RegExp(escapeRe(String(q).trim()), 'i');
      filter.$or = [{ title: re }, { description: re }, { location: re }];
    }
    if (category) filter.category = String(category);
    if (location) filter.location = new RegExp(escapeRe(String(location).trim()), 'i');
    if (type) filter.type = String(type);
    if (status) filter.status = String(status);
    const sorts = { newest: { date: -1 }, oldest: { date: 1 }, recent: { createdAt: -1 }, title: { title: 1 } };
    const items = await Item.find(filter)
      .populate('reporter', 'name')
      .sort(sorts[sort] || sorts.newest)
      .limit(Math.min(parseInt(limit) || 60, 200));
    res.json(items);
  } catch (err) { next(err); }
});

router.get('/meta', async (req, res, next) => {
  try {
    const locations = await Item.distinct('location');
    res.json({ categories: Item.CATEGORIES, locations: locations.sort() });
  } catch (err) { next(err); }
});

// Custom feature: duplicate-item alert
router.get('/duplicates', async (req, res, next) => {
  try {
    const { title = '', category } = req.query;
    const words = String(title).toLowerCase().split(/\W+/).filter(w => w.length >= 3).slice(0, 5);
    if (!words.length) return res.json([]);
    const filter = { status: 'open', $or: words.map(w => ({ title: new RegExp(escapeRe(w), 'i') })) };
    if (category) filter.category = String(category);
    res.json(await Item.find(filter).select('title type category location date').sort({ date: -1 }).limit(5));
  } catch (err) { next(err); }
});

router.get('/mine', protect, async (req, res, next) => {
  try {
    res.json(await Item.find({ reporter: req.user._id }).sort({ createdAt: -1 }));
  } catch (err) { next(err); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id).populate('reporter', 'name');
    if (!item) return res.status(404).json({ message: 'Item not found' });
    res.json(item);
  } catch (err) { next(err); }
});

router.post('/', protect, async (req, res, next) => {
  try {
    const errors = validate(req.body || {});
    if (errors.length) return res.status(400).json({ message: errors.join('. ') });
    const { type, title, category, description, location, date, image } = req.body;
    const item = await Item.create({ type, title, category, description, location, date, image: image || '', reporter: req.user._id });
    res.status(201).json(item);
  } catch (err) { next(err); }
});

router.put('/:id', protect, async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    if (String(item.reporter) !== String(req.user._id) && req.user.role !== 'admin')
      return res.status(403).json({ message: 'You can only edit your own listings' });
    const body = req.body || {};
    if (body.status !== undefined && !['open', 'claimed', 'resolved'].includes(body.status))
      return res.status(400).json({ message: 'Invalid status' });
    const errors = validate(body, true);
    if (errors.length) return res.status(400).json({ message: errors.join('. ') });
    ['type', 'title', 'category', 'description', 'location', 'date', 'image', 'status'].forEach(k => {
      if (body[k] !== undefined) item[k] = body[k];
    });
    await item.save();
    res.json(item);
  } catch (err) { next(err); }
});

router.delete('/:id', protect, async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    if (String(item.reporter) !== String(req.user._id) && req.user.role !== 'admin')
      return res.status(403).json({ message: 'You can only delete your own listings' });
    await Claim.deleteMany({ item: item._id });
    await item.deleteOne();
    res.json({ message: 'Item deleted' });
  } catch (err) { next(err); }
});

module.exports = router;
