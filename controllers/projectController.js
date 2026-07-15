const Project = require('../models/Project');

// @desc    Get all projects
// @route   GET /api/projects
// @access  Public
const getProjects = async (req, res, next) => {
  try {
    const projects = await Project.find({}).sort({ createdAt: -1 });
    return res.status(200).json(projects);
  } catch (error) {
    return next(error);
  }
};

// @desc    Get project by custom ID string
// @route   GET /api/projects/:id
// @access  Public
const getProjectById = async (req, res, next) => {
  try {
    const project = await Project.findOne({ id: req.params.id });
    if (!project) {
      res.status(404);
      throw new Error('Project not found');
    }
    return res.status(200).json(project);
  } catch (error) {
    return next(error);
  }
};

// @desc    Create a project
// @route   POST /api/projects
// @access  Private
const createProject = async (req, res, next) => {
  try {
    const { id, title, subtitle, category, tech, icon, bgGradient, problem, solution, features, liveUrl, codeUrl, filterCategory } = req.body;

    if (!id || !title || !subtitle || !category || !tech || !icon || !problem || !solution || !features || !filterCategory) {
      res.status(400);
      throw new Error('Please fill out all required fields');
    }

    const projectExists = await Project.findOne({ id });
    if (projectExists) {
      res.status(400);
      throw new Error('Project with this ID already exists');
    }

    const project = await Project.create({
      id,
      title,
      subtitle,
      category,
      tech: Array.isArray(tech) ? tech : tech.split(',').map(item => item.trim()),
      icon,
      bgGradient,
      problem,
      solution,
      features: Array.isArray(features) ? features : features.split('\n').map(item => item.trim()).filter(Boolean),
      liveUrl,
      codeUrl,
      filterCategory
    });

    return res.status(201).json({ success: true, data: project });
  } catch (error) {
    return next(error);
  }
};

// @desc    Update a project
// @route   PUT /api/projects/:id
// @access  Private
const updateProject = async (req, res, next) => {
  try {
    const project = await Project.findOne({ id: req.params.id });

    if (!project) {
      res.status(404);
      throw new Error('Project not found');
    }

    const { title, subtitle, category, tech, icon, bgGradient, problem, solution, features, liveUrl, codeUrl, filterCategory } = req.body;

    project.title = title || project.title;
    project.subtitle = subtitle || project.subtitle;
    project.category = category || project.category;
    if (tech) {
      project.tech = Array.isArray(tech) ? tech : tech.split(',').map(item => item.trim());
    }
    project.icon = icon || project.icon;
    project.bgGradient = bgGradient || project.bgGradient;
    project.problem = problem || project.problem;
    project.solution = solution || project.solution;
    if (features) {
      project.features = Array.isArray(features) ? features : features.split('\n').map(item => item.trim()).filter(Boolean);
    }
    project.liveUrl = liveUrl !== undefined ? liveUrl : project.liveUrl;
    project.codeUrl = codeUrl !== undefined ? codeUrl : project.codeUrl;
    project.filterCategory = filterCategory || project.filterCategory;

    const updatedProject = await project.save();
    return res.status(200).json({ success: true, data: updatedProject });
  } catch (error) {
    return next(error);
  }
};

// @desc    Delete a project
// @route   DELETE /api/projects/:id
// @access  Private
const deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findOne({ id: req.params.id });

    if (!project) {
      res.status(404);
      throw new Error('Project not found');
    }

    await Project.deleteOne({ id: req.params.id });
    return res.status(200).json({ success: true, message: 'Project removed successfully' });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject
};
