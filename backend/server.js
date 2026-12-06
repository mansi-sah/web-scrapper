require('node:dns').setServers(['8.8.8.8', '1.1.1.1']);
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { rateLimit } = require('express-rate-limit');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const ScrapedData = require('./models/ScrapedData');
const app = express();
app.disable('x-powered-by');
if (process.env.RENDER) app.set('trust proxy', 1);
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '16kb' }));
app.get('/api/health', (_req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({ status: connected ? 'ok' : 'unavailable', database: connected });
});
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 30,
  handler: (_req, res) => res.status(429).json({ error: 'Too many attempts. Try again later.' })
}), require('./routes/auth'));
app.use('/api/scrapes', require('./routes/scrapes'));
app.use((_req, res) => res.status(404).json({ error: 'Route not found.' }));
app.use((err, _req, res, _next) => {
  if (err.status === 400 || err.name === 'ValidationError') return res.status(400).json({ error: 'Invalid request data.' });
  if (err.status === 413) return res.status(413).json({ error: 'Request too large.' });
  console.error(err.message);
  res.status(500).json({ error: 'Server error. Please try again.' });
});
async function start() {
  if (!process.env.MONGODB_URI || (process.env.JWT_SECRET || '').length < 32 ||
      process.env.JWT_SECRET.startsWith('replace_')) throw new Error('Configure MONGODB_URI and a random JWT_SECRET.');
  await connectDB();
  await Promise.all([User.init(), ScrapedData.init()]);
  const port = process.env.PORT || 5000;
  app.listen(port, '0.0.0.0', () => console.log('Server running on port ' + port));
}
start().catch(err => { console.error(err.message); process.exit(1); });
