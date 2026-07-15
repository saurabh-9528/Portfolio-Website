const express = require('express');
const path = require('path');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const { errorHandler } = require('./middleware/errorMiddleware');
const User = require('./models/User');

// Load environment variables
dotenv.config();

// Connect to Database
connectDB();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Seed admin user if DB is empty
const seedAdminUser = async () => {
  try {
    const adminCount = await User.countDocuments();
    if (adminCount === 0) {
      const username = process.env.ADMIN_USERNAME || 'admin';
      const password = process.env.ADMIN_PASSWORD || 'adminpassword123';
      
      // The User model pre-save hook will handle password hashing
      await User.create({ username, password });
      console.log(`[Admin Seed] Admin user created automatically!`);
      console.log(`[Admin Seed] Username: ${username}`);
      console.log(`[Admin Seed] Password: ${password}`);
    }
  } catch (error) {
    console.error(`[Admin Seed Error] Failed to seed admin user: ${error.message}`);
  }
};
seedAdminUser();

// API Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/projects', require('./routes/projectRoutes'));
app.use('/api/skills', require('./routes/skillRoutes'));
app.use('/api/blogs', require('./routes/blogRoutes'));
app.use('/api/resume', require('./routes/resumeRoutes'));
app.use('/api/contact', require('./routes/contactRoutes'));

// Serve Admin Dashboard (statically built React app)
app.use('/admin', express.static(path.join(__dirname, 'admin-client/dist')));
app.get('/admin/*path', (req, res) => {
  res.sendFile(path.join(__dirname, 'admin-client/dist/index.html'));
});

// SECURE STATIC SERVING OF THE PUBLIC PORTFOLIO
// Serve specific allowed directories
app.use('/css', express.static(path.join(__dirname, 'css')));
app.use('/js', express.static(path.join(__dirname, 'js')));
app.use('/assets', express.static(path.join(__dirname, 'assets')));
app.use('/data', express.static(path.join(__dirname, 'data')));

// Serve specific root-level public files
const publicRootFiles = [
  'index.html',
  'about.html',
  'skills.html',
  'projects.html',
  'blog.html',
  'contact.html',
  'project-detail.html',
  'blog-post.html',
  '404.html',
  'manifest.json',
  'robots.txt',
  'sitemap.xml',
  'sw.js'
];

publicRootFiles.forEach(file => {
  app.get(`/${file}`, (req, res) => {
    res.sendFile(path.join(__dirname, file));
  });
});

// Default route serves index.html
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Global Error Handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
