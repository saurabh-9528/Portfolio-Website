const Skill = require('../models/Skill');

// @desc    Get all skills
// @route   GET /api/skills
// @access  Public
const getSkills = async (req, res, next) => {
  try {
    const skills = await Skill.find({});
    return res.status(200).json(skills);
  } catch (error) {
    return next(error);
  }
};

// @desc    Create a skill
// @route   POST /api/skills
// @access  Private
const createSkill = async (req, res, next) => {
  try {
    const { name, type, percentage, description, icon } = req.body;

    if (!name || !type) {
      res.status(400);
      throw new Error('Please fill out all required fields');
    }

    if (type === 'proficiency' && (percentage === undefined || percentage === '')) {
      res.status(400);
      throw new Error('Percentage is required for development proficiency skills');
    }

    const skill = await Skill.create({
      name,
      type,
      percentage: type === 'proficiency' ? Number(percentage) : undefined,
      description: type === 'technology' ? description : undefined,
      icon: type === 'technology' ? icon : undefined
    });

    return res.status(201).json({ success: true, data: skill });
  } catch (error) {
    return next(error);
  }
};

// @desc    Update a skill
// @route   PUT /api/skills/:id
// @access  Private
const updateSkill = async (req, res, next) => {
  try {
    const skill = await Skill.findById(req.params.id);

    if (!skill) {
      res.status(404);
      throw new Error('Skill not found');
    }

    const { name, type, percentage, description, icon } = req.body;

    skill.name = name || skill.name;
    skill.type = type || skill.type;

    if (skill.type === 'proficiency') {
      skill.percentage = percentage !== undefined ? Number(percentage) : skill.percentage;
      skill.description = undefined;
      skill.icon = undefined;
    } else {
      skill.percentage = undefined;
      skill.description = description !== undefined ? description : skill.description;
      skill.icon = icon !== undefined ? icon : skill.icon;
    }

    const updatedSkill = await skill.save();
    return res.status(200).json({ success: true, data: updatedSkill });
  } catch (error) {
    return next(error);
  }
};

// @desc    Delete a skill
// @route   DELETE /api/skills/:id
// @access  Private
const deleteSkill = async (req, res, next) => {
  try {
    const skill = await Skill.findById(req.params.id);

    if (!skill) {
      res.status(404);
      throw new Error('Skill not found');
    }

    await Skill.deleteOne({ _id: req.params.id });
    return res.status(200).json({ success: true, message: 'Skill removed successfully' });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getSkills,
  createSkill,
  updateSkill,
  deleteSkill
};
