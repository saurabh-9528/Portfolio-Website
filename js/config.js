// Global configuration for API base URL
// When hosted on Vercel, requests need to point to the Render backend URL.
// When running locally, it defaults to relative paths (empty string).

const API_BASE = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
  ? '' // Local environment
  : 'https://your-portfolio-backend.onrender.com'; // REPLACE with your actual Render Backend URL after deployment

window.API_BASE = API_BASE;
console.log('API Base URL configured as:', window.API_BASE || '(relative)');
