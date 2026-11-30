const router = require('express').Router();
const Item = require('../models/Item');
const Claim = require('../models/Claim');
const { protect } = require('../middleware/auth');

router.post('/', protect, async (req, res, next) => {
  try {
    const { itemId, message } = req.body || {};
    if (!itemId) return res.status(400).json({ message: 'itemId is required' });
    if (!message || message.trim().length < 10) return res.status(400).json({ message: 'Please describe proof of ownership (at least 10 characters)' });
    const item = await Item.findById(itemId);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    if (String(item.reporter) === String(req.user._id)) return res.status(400).json({ message: 'You cannot claim your own listing' });
    if (item.status !== 'open') return res.status(400).json({ message: 'This item is no longer open for claims' });
    if (await Claim.findOne({ item: item._id, claimant: req.user._id })) return res.status(409).json({ message: 'You have already submitted a claim for this item' });
    const claim = await Claim.create({ item: item._id, claimant: req.user._id, message });
    res.status(201).json(claim);
  } catch (err) { next(err); }
});

router.get('/mine', protect, async (req, res, next) => {
  try {
    res.json(await Claim.find({ claimant: req.user._id }).populate('item', 'title type status').sort({ createdAt: -1 }));
  } catch (err) { next(err); }
});

router.get('/received', protect, async (req, res, next) => {
  try {
    const myItems = await Item.find({ reporter: req.user._id }).select('_id');
    res.json(await Claim.find({ item: { $in: myItems.map(i => i._id) } })
      .populate('item', 'title type status').populate('claimant', 'name email').sort({ createdAt: -1 }));
  } catch (err) { next(err); }
});

router.patch('/:id', protect, async (req, res, next) => {
  try {
    const { status } = req.body || {};
    if (!['approved', 'rejected'].includes(status)) return res.status(400).json({ message: 'Status must be approved or rejected' });
    const claim = await Claim.findById(req.params.id);
    if (!claim) return res.status(404).json({ message: 'Claim not found' });
    const item = await Item.findById(claim.item);
    if (!item) return res.status(404).json({ message: 'Related item not found' });
    if (String(item.reporter) !== String(req.user._id) && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Only the listing owner or an admin can review claims' });
    if (claim.status !== 'pending') return res.status(400).json({ message: 'This claim has already been reviewed' });
    claim.status = status;
    await claim.save();
    if (status === 'approved') {
      item.status = 'claimed';
      await item.save();
      await Claim.updateMany({ item: item._id, _id: { $ne: claim._id }, status: 'pending' }, { status: 'rejected' });
    }
    res.json(claim);
  } catch (err) { next(err); }
});

router.delete('/:id', protect, async (req, res, next) => {
  try {
    const claim = await Claim.findById(req.params.id);
    if (!claim) return res.status(404).json({ message: 'Claim not found' });
    if (String(claim.claimant) !== String(req.user._id)) return res.status(403).json({ message: 'You can only withdraw your own claims' });
    if (claim.status !== 'pending') return res.status(400).json({ message: 'Only pending claims can be withdrawn' });
    await claim.deleteOne();
    res.json({ message: 'Claim withdrawn' });
  } catch (err) { next(err); }
});

module.exports = router;
