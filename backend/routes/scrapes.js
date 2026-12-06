const express = require('express');
const mongoose = require('mongoose');
const { rateLimit } = require('express-rate-limit');
const auth = require('../middleware/auth');
const ScrapedData = require('../models/ScrapedData');
const { scrape } = require('../services/scraper');
const router = express.Router();
router.use(auth);
router.get('/', async (req, res, next) => {
  try {
    const data = await ScrapedData.find({ user: req.userId }).sort({ createdAt: -1 }).limit(100);
    res.json(data);
  } catch (err) { next(err); }
});
router.post('/', rateLimit({ windowMs: 60000, limit: 6,
  keyGenerator: req => req.userId,
  handler: (_req, res) => res.status(429).json({ error: 'Please wait before scraping again.' })
}), async (req, res, next) => {
  let data;
  try { data = await scrape(req.body?.url); }
  catch (err) { return res.status(422).json({ error: err.message }); }
  try {
    const record = await ScrapedData.create({ ...data, user: req.userId });
    res.status(201).json(record);
  } catch (err) { next(err); }
});
router.delete('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid record ID.' });
    const record = await ScrapedData.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!record) return res.status(404).json({ error: 'Record not found.' });
    res.json({ message: 'Record deleted.' });
  } catch (err) { next(err); }
});
module.exports = router;
