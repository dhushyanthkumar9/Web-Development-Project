const router = require('express').Router();
const Item = require('../models/Item');
const Claim = require('../models/Claim');
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly);

router.get('/stats', async (req, res, next) => {
  try {
    const [users, items, claims, lost, found, open, claimed, resolved, pending, approved, rejected, byCat] = await Promise.all([
      User.countDocuments(), Item.countDocuments(), Claim.countDocuments(),
      Item.countDocuments({ type: 'lost' }), Item.countDocuments({ type: 'found' }),
      Item.countDocuments({ status: 'open' }), Item.countDocuments({ status: 'claimed' }), Item.countDocuments({ status: 'resolved' }),
      Claim.countDocuments({ status: 'pending' }), Claim.countDocuments({ status: 'approved' }), Claim.countDocuments({ status: 'rejected' }),
      Item.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }, { $sort: { count: -1 } }])
    ]);
    res.json({ users, items, claims, lost, found, open, claimed, resolved, pending, approved, rejected, byCategory: byCat.map(c => ({ category: c._id, count: c.count })) });
  } catch (err) { next(err); }
});

router.get('/items', async (req, res, next) => {
  try { res.json(await Item.find().populate('reporter', 'name email').select('-image').sort({ createdAt: -1 })); } catch (err) { next(err); }
});

router.get('/claims', async (req, res, next) => {
  try {
    res.json(await Claim.find().populate('item', 'title type status').populate('claimant', 'name email').sort({ createdAt: -1 }));
  } catch (err) { next(err); }
});

router.get('/users', async (req, res, next) => {
  try { res.json(await User.find().select('-password').sort({ createdAt: -1 })); } catch (err) { next(err); }
});

module.exports = router;
