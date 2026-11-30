require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
const fs = require('fs'); // Added to check files

const { errorHandler } = require('./middleware/error');
const { ensureSeed } = require('./seed-data');
const { connectDatabase, disconnectDatabase } = require('./db');

const app = express();

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json({ limit: '2mb' }));

// 1. API Routes
app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/items', require('./routes/items'));
app.use('/api/claims', require('./routes/claims'));
app.use('/api/admin', require('./routes/admin'));

// 2. Invalid API routes
app.use('/api', (req, res) => res.status(404).json({ message: 'API route not found' }));

// 3. Serve static frontend files
const publicPath = path.join(__dirname, 'public');
app.use(express.static(publicPath));

// 4. Catch-all for frontend (React/Vue/HTML)
app.get('*', (req, res) => {
  const indexPath = path.join(publicPath, 'index.html');
  
  // THIS WILL TELL US IF THE FILE EXISTS
  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    // If it doesn't exist, this will print the exact files in the public folder to your Render logs
    console.log("🚨 ERROR: index.html not found!");
    console.log("🚨 Files in public folder:", fs.readdirSync(publicPath));
    res.status(404).send("Frontend index.html is missing from the public folder. Check Render logs.");
  }
});

// 5. Error Handler
app.use(errorHandler);

const PORT = process.env.PORT || 3000;

connectDatabase()
  .then(async () => {
    console.log('MongoDB connected');
    await ensureSeed();
    app.listen(PORT, '0.0.0.0', () => {
      console.log('Server running on http://localhost:' + PORT);
    });
  })
  .catch(err => { 
    console.error('MongoDB connection failed:', err.message); 
    process.exit(1); 
  });