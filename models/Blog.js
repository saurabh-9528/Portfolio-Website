const mongoose = require('mongoose');

const BlogBodySectionSchema = new mongoose.Schema({
  type: {
    type: String,
    required: [true, 'Please specify section type (paragraph, heading-2, code)'],
    enum: ['paragraph', 'heading-2', 'code']
  },
  text: {
    type: String,
    required: [true, 'Please add section text']
  },
  // Used only if type === 'code'
  language: {
    type: String,
    default: ''
  }
}, { _id: false });

const BlogSchema = new mongoose.Schema({
  id: {
    type: String,
    required: [true, 'Please add a blog post ID'],
    unique: true,
    trim: true
  },
  title: {
    type: String,
    required: [true, 'Please add a blog title'],
    trim: true
  },
  date: {
    type: String,
    required: [true, 'Please add a publish date']
  },
  readTime: {
    type: String,
    required: [true, 'Please specify reading duration']
  },
  excerpt: {
    type: String,
    required: [true, 'Please add a brief excerpt']
  },
  tags: {
    type: [String],
    required: [true, 'Please add tags']
  },
  body: {
    type: [BlogBodySectionSchema],
    required: [true, 'Please provide the blog post content body']
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Blog', BlogSchema);
