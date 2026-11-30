require('dotenv').config();
const { ensureSeed } = require('./seed-data');
const { connectDatabase, disconnectDatabase } = require('./db');

connectDatabase()
  .then(ensureSeed)
  .then(() => { console.log('Seed complete'); return disconnectDatabase(); })
  .catch(err => { console.error(err); process.exit(1); });
