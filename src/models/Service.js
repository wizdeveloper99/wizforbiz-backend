const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  image: { type: String }, // URL from Cloudinary
  price: { type: Number },
  category: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Service', serviceSchema);
