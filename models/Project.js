const mongoose = require('mongoose');

const ProjectSchema = new mongoose.Schema({
  id: {
    type: String,
    required: [true, 'Please add a project ID'],
    unique: true,
    trim: true
  },
  title: {
    type: String,
    required: [true, 'Please add a project title'],
    trim: true
  },
  subtitle: {
    type: String,
    required: [true, 'Please add a project subtitle']
  },
  category: {
    type: String,
    required: [true, 'Please add a project category']
  },
  tech: {
    type: [String],
    required: [true, 'Please add technologies used']
  },
  icon: {
    type: String,
    required: [true, 'Please add a Lucide icon name']
  },
  bgGradient: {
    type: String,
    default: 'linear-gradient(135deg, var(--accent), rgba(139,92,246,0.3))'
  },
  problem: {
    type: String,
    required: [true, 'Please describe the problem']
  },
  solution: {
    type: String,
    required: [true, 'Please describe the solution']
  },
  features: {
    type: [String],
    required: [true, 'Please add project features']
  },
  liveUrl: {
    type: String,
    default: '#'
  },
  codeUrl: {
    type: String,
    default: '#'
  },
  filterCategory: {
    type: String,
    required: [true, 'Please add a filter category (web, tools, or open-source)'],
    enum: ['web', 'tools', 'open-source']
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Project', ProjectSchema);
