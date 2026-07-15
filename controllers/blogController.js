const Blog = require('../models/Blog');

// @desc    Get all blogs
// @route   GET /api/blogs
// @access  Public
const getBlogs = async (req, res, next) => {
  try {
    const blogs = await Blog.find({}).sort({ createdAt: -1 });
    return res.status(200).json(blogs);
  } catch (error) {
    return next(error);
  }
};

// @desc    Get blog by ID string
// @route   GET /api/blogs/:id
// @access  Public
const getBlogById = async (req, res, next) => {
  try {
    const blog = await Blog.findOne({ id: req.params.id });
    if (!blog) {
      res.status(404);
      throw new Error('Blog post not found');
    }
    return res.status(200).json(blog);
  } catch (error) {
    return next(error);
  }
};

// @desc    Create a blog post
// @route   POST /api/blogs
// @access  Private
const createBlog = async (req, res, next) => {
  try {
    const { id, title, date, readTime, excerpt, tags, body } = req.body;

    if (!id || !title || !date || !readTime || !excerpt || !tags || !body) {
      res.status(400);
      throw new Error('Please fill out all required fields');
    }

    const blogExists = await Blog.findOne({ id });
    if (blogExists) {
      res.status(400);
      throw new Error('Blog with this ID already exists');
    }

    const blog = await Blog.create({
      id,
      title,
      date,
      readTime,
      excerpt,
      tags: Array.isArray(tags) ? tags : tags.split(',').map(tag => tag.trim()),
      body: Array.isArray(body) ? body : (typeof body === 'string' ? JSON.parse(body) : body)
    });

    return res.status(201).json({ success: true, data: blog });
  } catch (error) {
    return next(error);
  }
};

// @desc    Update a blog post
// @route   PUT /api/blogs/:id
// @access  Private
const updateBlog = async (req, res, next) => {
  try {
    const blog = await Blog.findOne({ id: req.params.id });

    if (!blog) {
      res.status(404);
      throw new Error('Blog post not found');
    }

    const { title, date, readTime, excerpt, tags, body } = req.body;

    blog.title = title || blog.title;
    blog.date = date || blog.date;
    blog.readTime = readTime || blog.readTime;
    blog.excerpt = excerpt || blog.excerpt;
    if (tags) {
      blog.tags = Array.isArray(tags) ? tags : tags.split(',').map(tag => tag.trim());
    }
    if (body) {
      blog.body = Array.isArray(body) ? body : (typeof body === 'string' ? JSON.parse(body) : body);
    }

    const updatedBlog = await blog.save();
    return res.status(200).json({ success: true, data: updatedBlog });
  } catch (error) {
    return next(error);
  }
};

// @desc    Delete a blog post
// @route   DELETE /api/blogs/:id
// @access  Private
const deleteBlog = async (req, res, next) => {
  try {
    const blog = await Blog.findOne({ id: req.params.id });

    if (!blog) {
      res.status(404);
      throw new Error('Blog post not found');
    }

    await Blog.deleteOne({ id: req.params.id });
    return res.status(200).json({ success: true, message: 'Blog post removed successfully' });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getBlogs,
  getBlogById,
  createBlog,
  updateBlog,
  deleteBlog
};
