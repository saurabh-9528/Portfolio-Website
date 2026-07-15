const mongoose = require('mongoose');

const SkillSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a skill name'],
    trim: true
  },
  type: {
    type: String,
    required: [true, 'Please specify skill type (proficiency or technology)'],
    enum: ['proficiency', 'technology']
  },
  // Used if type === 'proficiency'
  percentage: {
    type: Number,
    min: 0,
    max: 100
  },
  // Used if type === 'technology'
  description: {
    type: String,
    trim: true
  },
  icon: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Skill', SkillSchema);
