const mongoose = require('mongoose');

const CATEGORIES = ['Electronics', 'Books', 'ID Cards', 'Clothing', 'Accessories', 'Keys', 'Bags', 'Others'];

const itemSchema = new mongoose.Schema({
  type: { type: String, enum: ['lost', 'found'], required: true },
  title: { type: String, required: true, trim: true, minlength: 3, maxlength: 80 },
  category: { type: String, enum: CATEGORIES, required: true },
  description: { type: String, required: true, trim: true, minlength: 10, maxlength: 1000 },
  location: { type: String, required: true, trim: true, maxlength: 100 },
  date: { type: Date, required: true },
  image: { type: String, default: '' },
  status: { type: String, enum: ['open', 'claimed', 'resolved'], default: 'open' },
  reporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  createdAt: { type: Date, default: Date.now }
});

const Item = mongoose.model('Item', itemSchema);
Item.CATEGORIES = CATEGORIES;
module.exports = Item;
