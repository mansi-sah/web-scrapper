const mongoose = require('mongoose');
const linkSchema = new mongoose.Schema({
  text: { type: String, maxlength: 300 },
  url: { type: String, required: true, maxlength: 2048 }
}, { _id: false });
const scrapedSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId,
    ref: 'User', required: true, index: true },
  url: { type: String, required: true, maxlength: 2048,
    match: /^https?:\/\// },
  title: { type: String, required: true, maxlength: 300 },
  description: { type: String, maxlength: 1000 },
  headings: [{ type: String, maxlength: 300 }],
  links: [linkSchema],
  text: { type: String, maxlength: 3000 },
  imageCount: { type: Number, min: 0, required: true }
}, { timestamps: true, collection: 'scraped_data' });
scrapedSchema.index({ user: 1, createdAt: -1 });
module.exports = mongoose.model('ScrapedData', scrapedSchema);
