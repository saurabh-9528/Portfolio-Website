const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Load models
const Project = require('../models/Project');
const Skill = require('../models/Skill');
const Blog = require('../models/Blog');

// Connect to Database
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/portfolio');
    console.log('Database connected for seeding...');
  } catch (error) {
    console.error('Database connection failed:', error.message);
    process.exit(1);
  }
};

// Data to Seed
const skillsData = [
  // Development Proficiencies
  { name: 'Frontend Development', type: 'proficiency', percentage: 90 },
  { name: 'Backend Systems (Node.js, APIs)', type: 'proficiency', percentage: 85 },
  { name: 'UI / UX Prototyping', type: 'proficiency', percentage: 80 },
  { name: 'Database Engineering (SQL, ETL)', type: 'proficiency', percentage: 75 },

  // Technologies
  { name: 'HTML5', type: 'technology', description: 'Structure & SEO', icon: 'html5' },
  { name: 'CSS3', type: 'technology', description: 'Grid & Variables', icon: 'palette' },
  { name: 'JavaScript', type: 'technology', description: 'ES6+ Vanilla', icon: 'braces' },
  { name: 'Node.js', type: 'technology', description: 'REST API Engine', icon: 'terminal' },
  { name: 'SQL DBs', type: 'technology', description: 'Postgres / SQLite', icon: 'database' },
  { name: 'Git & CI', type: 'technology', description: 'Version Tracking', icon: 'git-branch' },
  { name: 'React / UI', type: 'technology', description: 'UI Component modularity', icon: 'layers' },
  { name: 'NPM / Build', type: 'technology', description: 'Tool chains & Bundling', icon: 'package' }
];

const seedData = async () => {
  try {
    await connectDB();

    // Clear existing data
    console.log('Clearing existing data from database...');
    await Project.deleteMany({});
    await Skill.deleteMany({});
    await Blog.deleteMany({});

    // 1. Seed Skills
    console.log('Seeding skills...');
    await Skill.insertMany(skillsData);
    console.log(`Seeded ${skillsData.length} skills successfully!`);

    // 2. Seed Projects from projects.json
    console.log('Reading projects.json...');
    const projectsPath = path.join(__dirname, '../data/projects.json');
    if (fs.existsSync(projectsPath)) {
      const projectsRaw = fs.readFileSync(projectsPath, 'utf8');
      const projectsJson = JSON.parse(projectsRaw);

      // Add filterCategory to each project based on its ID
      const projectsToSeed = projectsJson.map(project => {
        let filterCategory = 'web';
        if (project.id === 'parser') filterCategory = 'tools';
        if (project.id === 'animator') filterCategory = 'open-source';
        
        return {
          ...project,
          filterCategory
        };
      });

      await Project.insertMany(projectsToSeed);
      console.log(`Seeded ${projectsToSeed.length} projects successfully!`);
    } else {
      console.warn('data/projects.json not found, skipping project seeding.');
    }

    // 3. Seed Blogs from blogPosts.json
    console.log('Reading blogPosts.json...');
    const blogsPath = path.join(__dirname, '../data/blogPosts.json');
    if (fs.existsSync(blogsPath)) {
      const blogsRaw = fs.readFileSync(blogsPath, 'utf8');
      const blogsJson = JSON.parse(blogsRaw);

      await Blog.insertMany(blogsJson);
      console.log(`Seeded ${blogsJson.length} blogs successfully!`);
    } else {
      console.warn('data/blogPosts.json not found, skipping blog seeding.');
    }

    console.log('Database seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedData();
