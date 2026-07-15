# Full Stack MERN Portfolio Website

This is a premium, full-stack conversion of the developer portfolio website. It features a complete MVC backend powered by Node.js, Express, and Mongoose, a dynamic data layer stored in MongoDB (compatible with MongoDB Atlas), and a glassmorphic React Admin Dashboard served at `/admin`.

---

## 🏗️ Stack & Architecture

- **Frontend**: Responsive HTML5, CSS3, ES6+ JavaScript, AOS transitions, Lucide icons, and Typed.js.
- **Admin Dashboard**: React + Vite SPA themed with custom glassmorphism.
- **Backend API**: Node.js & Express.js.
- **Database**: MongoDB (Mongoose schemas for Projects, Skills, Blogs, and Contact Messages).
- **Authentication**: JWT verification with HTTP-only tokens and bcryptjs password hashing.
- **File Uploads**: Multer configured to safely overwrite and replace the downloadable resume PDF.

---

## ⚙️ Environment Variables (`.env`)

Create a `.env` file in the root directory (based on `.env.example`):
```env
PORT=5000
NODE_ENV=production
MONGO_URI=mongodb+srv://<username>:<password>@<your-cluster>.mongodb.net/portfolio
JWT_SECRET=your_jwt_super_secret_key_change_me
ADMIN_USERNAME=admin
ADMIN_PASSWORD=your_secure_admin_password
```

---

## 🚀 Decoupled Production Deployment

The project is split-ready for optimal deployment:
1. **Backend API & Admin Panel** on **Render**.
2. **Public Portfolio Frontend** on **Vercel**.

### 1. Deploying the Backend to Render
1. Create a Web Service on [Render](https://render.com) and link your repository.
2. Configure the following details in the Web Service settings:
   - **Environment**: `Node`
   - **Build Command**: `npm run build` (This installs dependencies and compiles the React Admin Panel automatically)
   - **Start Command**: `npm start`
3. In the **Environment** tab, add your environment variables (`MONGO_URI` from Atlas, `JWT_SECRET`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `PORT=5000`).
4. Render will deploy your service and provide a public URL (e.g. `https://portfolio-backend.onrender.com`).

### 2. Swapping to MongoDB Atlas
1. Sign up on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and create a free Shared Cluster.
2. Under **Network Access**, whitelist connection IP addresses (use `0.0.0.0/0` to allow Render's dynamic IPs).
3. Under **Database Access**, create a user with read/write privileges.
4. Click **Connect** -> **Connect your application** -> Copy the connection string.
5. Provide this connection string as the `MONGO_URI` variable on Render.

### 3. Deploying the Frontend to Vercel
1. In the `js/config.js` file, replace `'https://your-portfolio-backend.onrender.com'` with your actual Render service URL:
   ```javascript
   const API_BASE = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
     ? ''
     : 'https://portfolio-backend.onrender.com';
   ```
2. Create a project on [Vercel](https://vercel.com) and link your repository.
3. Vercel will automatically identify the project and deploy the root directory as a static website.
4. Clean URLs (e.g. `/projects` instead of `/projects.html`) are supported natively via `vercel.json`.

---

## 💻 How to Run Locally

### 1. Prerequisites
- [Node.js](https://nodejs.org) installed.
- [MongoDB Community Server](https://www.mongodb.com/try/download/community) installed and running locally.

### 2. Installation & Setup
1. Clone the repository and install root dependencies:
   ```bash
   npm install
   ```
2. Copy the configuration template and customize secrets:
   ```bash
   cp .env.example .env
   ```
3. Run the database seed script to populate initial data:
   ```bash
   npm run seed
   ```
   *(This inserts the 4 default projects, 12 skills, 3 blogs, and seeds the administrator account)*

### 3. Running the App
- **Start Backend and serve Dashboard in development mode**:
  ```bash
  npm run dev
  ```
  The API will start on `http://localhost:5000`, the Portfolio will be accessible at `http://localhost:5000/`, and the Admin Panel will be served at `http://localhost:5000/admin`.
- **Recompile Admin Panel React Bundle**:
  ```bash
  npm run build-admin
  ```

---

## 🔒 Security Auditing

- **Route Guards**: All mutation routes (`POST`, `PUT`, `DELETE` on projects, skills, and blogs, and `POST` on resume replacement) are guarded. Unauthorized calls receive a `401 Unauthorized` response.
- **Directory Protection**: The Node server is configured to whitelist only the public files and explicitly blocks requests targeting backend controllers, configurations, or schemas.
- **Git Security**: A `.gitignore` file is provided to prevent committing `.env` files, dependency trees, and local database storage directories.
