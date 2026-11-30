const User = require('./models/User');
const Item = require('./models/Item');

const daysAgo = (n) => new Date(Date.now() - n * 86400000);

async function ensureSeed() {
  let demo = await User.findOne({ email: 'demo@sai.edu' });
  if (!(await User.findOne({ email: 'admin@sai.edu' }))) {
    await User.create({ name: 'Campus Admin', email: 'admin@sai.edu', password: 'Admin@123', role: 'admin' });
  }
  if (!demo) demo = await User.create({ name: 'Demo Student', email: 'demo@sai.edu', password: 'User@123', role: 'user' });

  if (await Item.countDocuments() > 0) return;
  const r = demo._id;
  const items = [
    { type: 'lost', title: 'Black Dell Laptop Bag', category: 'Bags', description: 'Black laptop bag with a Dell charger and a blue notebook inside.', location: 'Library', date: daysAgo(1) },
    { type: 'found', title: 'Casio Scientific Calculator', category: 'Electronics', description: 'Found a Casio fx-991 calculator on a desk after the evening class.', location: 'Block A - Room 204', date: daysAgo(2) },
    { type: 'lost', title: 'Student ID Card', category: 'ID Cards', description: 'Lost my Sai University ID card with a red lanyard near the canteen.', location: 'Canteen', date: daysAgo(3) },
    { type: 'found', title: 'Bunch of Keys with Blue Keychain', category: 'Keys', description: 'Three keys on a blue keychain with a small football charm.', location: 'Sports Ground', date: daysAgo(3) },
    { type: 'lost', title: 'Silver Wrist Watch', category: 'Accessories', description: 'Silver analog watch with a brown leather strap, lost after gym session.', location: 'Gymnasium', date: daysAgo(4) },
    { type: 'found', title: 'Navy Blue Hoodie', category: 'Clothing', description: 'Navy blue hoodie with a white logo found on a bench outside the hostel.', location: 'Hostel Block B', date: daysAgo(5) },
    { type: 'lost', title: 'Data Structures Textbook', category: 'Books', description: 'Data Structures and Algorithms textbook with my name written inside the cover.', location: 'Block B - Seminar Hall', date: daysAgo(6) },
    { type: 'found', title: 'White Wireless Earbuds', category: 'Electronics', description: 'White earbuds in a charging case found near the vending machine.', location: 'Canteen', date: daysAgo(7) },
    { type: 'lost', title: 'Prescription Spectacles', category: 'Accessories', description: 'Black rectangular spectacles in a green hard case, lost in the lab.', location: 'Computer Lab 2', date: daysAgo(8) },
    { type: 'found', title: 'Green Steel Water Bottle', category: 'Others', description: 'Green steel water bottle with stickers found in the auditorium.', location: 'Auditorium', date: daysAgo(9) },
    { type: 'lost', title: 'Grey Power Bank', category: 'Electronics', description: 'Grey 10000mAh power bank with a scratch on the back.', location: 'Library', date: daysAgo(10) },
    { type: 'found', title: 'Red Umbrella', category: 'Others', description: 'Red foldable umbrella left at the main gate security desk.', location: 'Main Gate', date: daysAgo(11) }
  ].map(i => ({ ...i, reporter: r }));
  await Item.insertMany(items);
  console.log('Seeded sample users and ' + items.length + ' items');
}

module.exports = { ensureSeed };
