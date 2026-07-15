import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Award, 
  BookOpen, 
  FileText, 
  LogOut, 
  Plus, 
  Edit, 
  Trash2, 
  Upload, 
  X, 
  Lock, 
  User, 
  Check, 
  AlertCircle, 
  ExternalLink,
  Code,
  MessageSquare,
  Mail
} from 'lucide-react';

const API_BASE = '/api';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('adminToken') || '');
  const [username, setUsername] = useState(localStorage.getItem('adminUser') || '');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState('projects');
  
  // Login Form
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  
  // Database States
  const [projects, setProjects] = useState([]);
  const [skills, setSkills] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [messages, setMessages] = useState([]);
  
  // UI States
  const [error, setError] = useState('');
  const [successToast, setSuccessToast] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState(''); // 'project', 'skill', 'blog'
  const [editItem, setEditItem] = useState(null); // Item being edited (null for Add)
  
  // Form States
  const [projectForm, setProjectForm] = useState({
    id: '', title: '', subtitle: '', category: '', tech: '', icon: 'layout-dashboard',
    bgGradient: 'linear-gradient(135deg, var(--accent), rgba(139,92,246,0.3))',
    problem: '', solution: '', features: '', liveUrl: '', codeUrl: '', filterCategory: 'web'
  });
  
  const [skillForm, setSkillForm] = useState({
    name: '', type: 'technology', percentage: '', description: '', icon: 'cpu'
  });
  
  const [blogForm, setBlogForm] = useState({
    id: '', title: '', date: '', readTime: '', excerpt: '', tags: '',
    body: [{ type: 'paragraph', text: '', language: '' }]
  });
  
  const [resumeFile, setResumeFile] = useState(null);
  const [resumeUploading, setResumeUploading] = useState(false);

  // Authenticate user check
  useEffect(() => {
    if (token) {
      fetch(`${API_BASE}/auth/verify`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      .then(res => {
        if (res.ok) {
          setIsAuthenticated(true);
        } else {
          handleLogout();
        }
      })
      .catch(() => handleLogout());
    }
  }, [token]);

  // Fetch data on login
  useEffect(() => {
    if (isAuthenticated) {
      fetchProjects();
      fetchSkills();
      fetchBlogs();
      fetchMessages();
    }
  }, [isAuthenticated]);

  // Toast auto-dismiss
  useEffect(() => {
    if (successToast) {
      const timer = setTimeout(() => setSuccessToast(''), 3000);
      return () => clearTimeout(timer);
    }
  }, [successToast]);

  const showToast = (message) => {
    setSuccessToast(message);
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    setToken('');
    setUsername('');
    setIsAuthenticated(false);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: loginUser, password: loginPass })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Login failed');
      
      localStorage.setItem('adminToken', data.token);
      localStorage.setItem('adminUser', data.username);
      setToken(data.token);
      setUsername(data.username);
      setIsAuthenticated(true);
      setLoginUser('');
      setLoginPass('');
      showToast('Logged in successfully!');
    } catch (err) {
      setError(err.message);
    }
  };

  // --- API Fetches ---
  const fetchProjects = async () => {
    const res = await fetch(`${API_BASE}/projects`);
    const data = await res.json();
    setProjects(data);
  };

  const fetchSkills = async () => {
    const res = await fetch(`${API_BASE}/skills`);
    const data = await res.json();
    setSkills(data);
  };

  const fetchBlogs = async () => {
    const res = await fetch(`${API_BASE}/blogs`);
    const data = await res.json();
    setBlogs(data);
  };

  const fetchMessages = async () => {
    try {
      const res = await fetch(`${API_BASE}/contact`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setMessages(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // --- CRUD Project ---
  const saveProject = async (e) => {
    e.preventDefault();
    setError('');
    const method = editItem ? 'PUT' : 'POST';
    const url = editItem ? `${API_BASE}/projects/${editItem.id}` : `${API_BASE}/projects`;
    
    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(projectForm)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Error saving project');
      
      showToast(editItem ? 'Project updated successfully!' : 'Project created successfully!');
      fetchProjects();
      closeFormModal();
    } catch (err) {
      setError(err.message);
    }
  };

  const deleteProject = async (id) => {
    if (!window.confirm('Are you sure you want to delete this project?')) return;
    try {
      const res = await fetch(`${API_BASE}/projects/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Error deleting project');
      
      showToast('Project deleted successfully!');
      fetchProjects();
    } catch (err) {
      alert(err.message);
    }
  };

  // --- CRUD Skill ---
  const saveSkill = async (e) => {
    e.preventDefault();
    setError('');
    const method = editItem ? 'PUT' : 'POST';
    const url = editItem ? `${API_BASE}/skills/${editItem._id}` : `${API_BASE}/skills`;
    
    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(skillForm)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Error saving skill');
      
      showToast(editItem ? 'Skill updated successfully!' : 'Skill created successfully!');
      fetchSkills();
      closeFormModal();
    } catch (err) {
      setError(err.message);
    }
  };

  const deleteSkill = async (id) => {
    if (!window.confirm('Are you sure you want to delete this skill?')) return;
    try {
      const res = await fetch(`${API_BASE}/skills/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Error deleting skill');
      
      showToast('Skill deleted successfully!');
      fetchSkills();
    } catch (err) {
      alert(err.message);
    }
  };

  // --- CRUD Blog ---
  const saveBlog = async (e) => {
    e.preventDefault();
    setError('');
    const method = editItem ? 'PUT' : 'POST';
    const url = editItem ? `${API_BASE}/blogs/${editItem.id}` : `${API_BASE}/blogs`;
    
    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(blogForm)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Error saving blog post');
      
      showToast(editItem ? 'Blog post updated successfully!' : 'Blog post created successfully!');
      fetchBlogs();
      closeFormModal();
    } catch (err) {
      setError(err.message);
    }
  };

  const deleteBlog = async (id) => {
    if (!window.confirm('Are you sure you want to delete this blog post?')) return;
    try {
      const res = await fetch(`${API_BASE}/blogs/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Error deleting blog post');
      
      showToast('Blog post deleted successfully!');
      fetchBlogs();
    } catch (err) {
      alert(err.message);
    }
  };

  // --- Delete Contact Message ---
  const deleteContactMessage = async (id) => {
    if (!window.confirm('Are you sure you want to delete this message?')) return;
    try {
      const res = await fetch(`${API_BASE}/contact/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Error deleting message');
      
      showToast('Message deleted successfully!');
      fetchMessages();
    } catch (err) {
      alert(err.message);
    }
  };

  // --- Upload Resume ---
  const handleResumeUpload = async (e) => {
    e.preventDefault();
    if (!resumeFile) return;
    
    setError('');
    setResumeUploading(true);
    const formData = new FormData();
    formData.append('resume', resumeFile);

    try {
      const res = await fetch(`${API_BASE}/resume/upload`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Error uploading file');
      
      showToast('Resume PDF replaced successfully!');
      setResumeFile(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setResumeUploading(false);
    }
  };

  // --- Modal Openers ---
  const openAddModal = (type) => {
    setError('');
    setEditItem(null);
    setModalType(type);
    setIsModalOpen(true);
    
    if (type === 'project') {
      setProjectForm({
        id: '', title: '', subtitle: '', category: '', tech: '', icon: 'layout-dashboard',
        bgGradient: 'linear-gradient(135deg, var(--accent), rgba(139,92,246,0.3))',
        problem: '', solution: '', features: '', liveUrl: '', codeUrl: '', filterCategory: 'web'
      });
    } else if (type === 'skill') {
      setSkillForm({
        name: '', type: 'technology', percentage: '', description: '', icon: 'cpu'
      });
    } else if (type === 'blog') {
      setBlogForm({
        id: '', title: '', date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
        readTime: '', excerpt: '', tags: '', body: [{ type: 'paragraph', text: '', language: '' }]
      });
    }
  };

  const openEditModal = (type, item) => {
    setError('');
    setEditItem(item);
    setModalType(type);
    setIsModalOpen(true);
    
    if (type === 'project') {
      setProjectForm({
        id: item.id,
        title: item.title,
        subtitle: item.subtitle,
        category: item.category,
        tech: item.tech.join(', '),
        icon: item.icon,
        bgGradient: item.bgGradient,
        problem: item.problem,
        solution: item.solution,
        features: item.features.join('\n'),
        liveUrl: item.liveUrl,
        codeUrl: item.codeUrl,
        filterCategory: item.filterCategory
      });
    } else if (type === 'skill') {
      setSkillForm({
        name: item.name,
        type: item.type,
        percentage: item.percentage !== undefined ? item.percentage : '',
        description: item.description !== undefined ? item.description : '',
        icon: item.icon !== undefined ? item.icon : ''
      });
    } else if (type === 'blog') {
      setBlogForm({
        id: item.id,
        title: item.title,
        date: item.date,
        readTime: item.readTime,
        excerpt: item.excerpt,
        tags: item.tags.join(', '),
        body: item.body
      });
    }
  };

  const closeFormModal = () => {
    setIsModalOpen(false);
    setEditItem(null);
    setError('');
  };

  // --- Dynamic Blog Body List Modifier ---
  const handleBlogBodyChange = (index, field, value) => {
    const newBody = [...blogForm.body];
    newBody[index][field] = value;
    setBlogForm({ ...blogForm, body: newBody });
  };

  const addBlogBodySection = (type) => {
    setBlogForm({
      ...blogForm,
      body: [...blogForm.body, { type, text: '', language: type === 'code' ? 'javascript' : '' }]
    });
  };

  const removeBlogBodySection = (index) => {
    const newBody = blogForm.body.filter((_, i) => i !== index);
    setBlogForm({ ...blogForm, body: newBody });
  };

  // --- RENDER PORTAL ---
  if (!isAuthenticated) {
    return (
      <div className="admin-app">
        <div className="blur-blob blob-1"></div>
        <div className="blur-blob blob-2"></div>
        <div className="login-container">
          <div className="login-card glass-card">
            <div className="login-header">
              <h1 className="login-logo">Saurabh<span>.</span>Admin</h1>
              <p className="login-subtitle">Secure access credentials required</p>
            </div>
            
            {error && (
              <div className="error-alert">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}
            
            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label className="form-label" htmlFor="username">Username</label>
                <div style={{ position: 'relative' }}>
                  <User size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }} />
                  <input 
                    type="text" 
                    id="username" 
                    className="form-input" 
                    style={{ paddingLeft: '2.5rem' }} 
                    placeholder="Enter admin username"
                    value={loginUser}
                    onChange={(e) => setLoginUser(e.target.value)}
                    required
                  />
                </div>
              </div>
              
              <div className="form-group">
                <label className="form-label" htmlFor="password">Password</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }} />
                  <input 
                    type="password" 
                    id="password" 
                    className="form-input" 
                    style={{ paddingLeft: '2.5rem' }} 
                    placeholder="Enter admin password"
                    value={loginPass}
                    onChange={(e) => setLoginPass(e.target.value)}
                    required
                  />
                </div>
              </div>
              
              <button type="submit" className="btn btn-primary" style={{ marginTop: '1rem' }}>
                Access Portal
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-app">
      <div className="blur-blob blob-1"></div>
      <div className="blur-blob blob-2"></div>
      
      {/* Toast Alert */}
      {successToast && (
        <div className="toast-container">
          <div className="toast">{successToast}</div>
        </div>
      )}

      {/* Header */}
      <header className="dashboard-header">
        <div className="dashboard-logo">Saurabh<span>.</span>Dashboard</div>
        <div className="dashboard-user-actions">
          <span className="dashboard-username">Welcome, {username}</span>
          <button className="btn btn-secondary" onClick={handleLogout} style={{ padding: '0.5rem 1rem', display: 'flex', gap: '0.4rem', fontSize: '0.9rem' }}>
            <LogOut size={16} /> Logout
          </button>
        </div>
      </header>
      
      {/* Main Workspace */}
      <div className="dashboard-main">
        {/* Sidebar */}
        <aside className="dashboard-sidebar">
          <nav className="nav-menu">
            <div 
              className={`nav-item ${activeTab === 'projects' ? 'active' : ''}`}
              onClick={() => { setActiveTab('projects'); setError(''); }}
            >
              <LayoutDashboard size={18} /> Projects
            </div>
            
            <div 
              className={`nav-item ${activeTab === 'skills' ? 'active' : ''}`}
              onClick={() => { setActiveTab('skills'); setError(''); }}
            >
              <Award size={18} /> Skills
            </div>
            
            <div 
              className={`nav-item ${activeTab === 'blogs' ? 'active' : ''}`}
              onClick={() => { setActiveTab('blogs'); setError(''); }}
            >
              <BookOpen size={18} /> Blogs
            </div>
            
            <div 
              className={`nav-item ${activeTab === 'messages' ? 'active' : ''}`}
              onClick={() => { setActiveTab('messages'); setError(''); }}
            >
              <MessageSquare size={18} /> Messages
            </div>

            <div 
              className={`nav-item ${activeTab === 'resume' ? 'active' : ''}`}
              onClick={() => { setActiveTab('resume'); setError(''); }}
            >
              <FileText size={18} /> Resume PDF
            </div>
          </nav>
        </aside>
        
        {/* Content Area */}
        <main className="dashboard-content">
          {error && activeTab === 'resume' && (
            <div className="error-alert">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {/* TAB 1: PROJECTS */}
          {activeTab === 'projects' && (
            <div>
              <div className="content-header">
                <h2 className="content-title">Manage Projects</h2>
                <button className="btn btn-primary" onClick={() => openAddModal('project')} style={{ width: 'auto', padding: '0.6rem 1.2rem' }}>
                  <Plus size={16} /> Add Project
                </button>
              </div>
              
              <div className="table-container">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Category</th>
                      <th>Filter Key</th>
                      <th>Tags</th>
                      <th>Links</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {projects.map((project) => (
                      <tr key={project._id}>
                        <td style={{ fontWeight: '600' }}>{project.title}</td>
                        <td>{project.category}</td>
                        <td><span className="tag-badge" style={{ background: 'rgba(6, 182, 212, 0.15)', color: 'var(--accent-secondary)', borderColor: 'rgba(6, 182, 212, 0.3)' }}>{project.filterCategory}</span></td>
                        <td>
                          {project.tech.map((t, idx) => (
                            <span key={idx} className="tag-badge">{t}</span>
                          ))}
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.8rem', fontSize: '0.85rem' }}>
                            {project.liveUrl !== '#' && <a href={project.liveUrl} target="_blank" rel="noreferrer" className="dashboard-username" style={{ display: 'flex', gap: '0.2rem', alignItems: 'center' }}>Live <ExternalLink size={12} /></a>}
                            {project.codeUrl !== '#' && <a href={project.codeUrl} target="_blank" rel="noreferrer" className="dashboard-username" style={{ display: 'flex', gap: '0.2rem', alignItems: 'center' }}>Code <ExternalLink size={12} /></a>}
                          </div>
                        </td>
                        <td>
                          <div className="action-buttons">
                            <button className="btn-icon btn-icon-edit" title="Edit" onClick={() => openEditModal('project', project)}>
                              <Edit size={16} />
                            </button>
                            <button className="btn-icon btn-icon-delete" title="Delete" onClick={() => deleteProject(project.id)}>
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {projects.length === 0 && (
                      <tr>
                        <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>No projects found in database.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 2: SKILLS */}
          {activeTab === 'skills' && (
            <div>
              <div className="content-header">
                <h2 className="content-title">Manage Skills</h2>
                <button className="btn btn-primary" onClick={() => openAddModal('skill')} style={{ width: 'auto', padding: '0.6rem 1.2rem' }}>
                  <Plus size={16} /> Add Skill
                </button>
              </div>
              
              <div className="table-container">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Type</th>
                      <th>Percentage / Details</th>
                      <th>Icon / Class</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {skills.map((skill) => (
                      <tr key={skill._id}>
                        <td style={{ fontWeight: '600' }}>{skill.name}</td>
                        <td>
                          <span className={`tag-badge ${skill.type === 'proficiency' ? '' : 'active'}`} style={{ 
                            background: skill.type === 'proficiency' ? 'rgba(139, 92, 246, 0.15)' : 'rgba(6, 182, 212, 0.15)',
                            color: skill.type === 'proficiency' ? 'var(--accent)' : 'var(--accent-secondary)',
                            borderColor: skill.type === 'proficiency' ? 'rgba(139, 92, 246, 0.3)' : 'rgba(6, 182, 212, 0.3)'
                          }}>
                            {skill.type === 'proficiency' ? 'Proficiency' : 'Technology'}
                          </span>
                        </td>
                        <td>
                          {skill.type === 'proficiency' ? `${skill.percentage}%` : (skill.description || 'N/A')}
                        </td>
                        <td>
                          <span style={{ fontFamily: 'monospace', color: 'var(--accent-secondary)' }}>{skill.icon || 'N/A'}</span>
                        </td>
                        <td>
                          <div className="action-buttons">
                            <button className="btn-icon btn-icon-edit" title="Edit" onClick={() => openEditModal('skill', skill)}>
                              <Edit size={16} />
                            </button>
                            <button className="btn-icon btn-icon-delete" title="Delete" onClick={() => deleteSkill(skill._id)}>
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {skills.length === 0 && (
                      <tr>
                        <td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>No skills found in database.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: BLOGS */}
          {activeTab === 'blogs' && (
            <div>
              <div className="content-header">
                <h2 className="content-title">Manage Blogs</h2>
                <button className="btn btn-primary" onClick={() => openAddModal('blog')} style={{ width: 'auto', padding: '0.6rem 1.2rem' }}>
                  <Plus size={16} /> Add Blog Post
                </button>
              </div>
              
              <div className="table-container">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Date</th>
                      <th>Read Time</th>
                      <th>Tags</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {blogs.map((blog) => (
                      <tr key={blog._id}>
                        <td style={{ fontWeight: '600' }}>{blog.title}</td>
                        <td>{blog.date}</td>
                        <td>{blog.readTime}</td>
                        <td>
                          {blog.tags.map((t, idx) => (
                            <span key={idx} className="tag-badge">{t}</span>
                          ))}
                        </td>
                        <td>
                          <div className="action-buttons">
                            <button className="btn-icon btn-icon-edit" title="Edit" onClick={() => openEditModal('blog', blog)}>
                              <Edit size={16} />
                            </button>
                            <button className="btn-icon btn-icon-delete" title="Delete" onClick={() => deleteBlog(blog.id)}>
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {blogs.length === 0 && (
                      <tr>
                        <td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>No blog posts found in database.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: CONTACT MESSAGES */}
          {activeTab === 'messages' && (
            <div>
              <div className="content-header">
                <h2 className="content-title">Contact Messages</h2>
              </div>
              
              <div className="table-container">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Sender</th>
                      <th>Subject</th>
                      <th>Message</th>
                      <th>Received At</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {messages.map((msg) => (
                      <tr key={msg._id}>
                        <td>
                          <div style={{ fontWeight: '600' }}>{msg.name}</div>
                          <a href={`mailto:${msg.email}`} style={{ fontSize: '0.8rem', color: 'var(--accent-secondary)', display: 'inline-flex', gap: '0.2rem', alignItems: 'center' }}>
                            <Mail size={12} /> {msg.email}
                          </a>
                        </td>
                        <td style={{ fontWeight: '500', color: 'var(--text-primary)' }}>{msg.subject}</td>
                        <td>
                          <div style={{ maxWidt: '400px', fontSize: '0.9rem', color: 'var(--text-secondary)', whiteSpace: 'pre-wrap', lineHeight: '1.4' }}>
                            {msg.message}
                          </div>
                        </td>
                        <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          {new Date(msg.createdAt).toLocaleString('en-US', {
                            month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                          })}
                        </td>
                        <td>
                          <div className="action-buttons">
                            <button className="btn-icon btn-icon-delete" title="Dismiss Message" onClick={() => deleteContactMessage(msg._id)}>
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {messages.length === 0 && (
                      <tr>
                        <td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>No messages received yet.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 5: RESUME */}
          {activeTab === 'resume' && (
            <div style={{ maxWidth: '600px' }}>
              <div className="content-header">
                <h2 className="content-title">Upload / Replace Resume</h2>
              </div>
              
              <div className="glass-card" style={{ padding: '2.5rem' }}>
                <form onSubmit={handleResumeUpload}>
                  <div className="form-group">
                    <label className="form-label">Resume PDF File</label>
                    <div 
                      className="upload-dropzone"
                      onClick={() => document.getElementById('resume-file').click()}
                    >
                      <Upload size={40} className="upload-icon" />
                      <p style={{ fontWeight: '500' }}>Click to select PDF or drag it here</p>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>Only PDF documents are allowed (Max 10MB)</p>
                      
                      {resumeFile && (
                        <p className="upload-filename">Selected: {resumeFile.name}</p>
                      )}
                    </div>
                    
                    <input 
                      type="file" 
                      id="resume-file" 
                      accept="application/pdf"
                      style={{ display: 'none' }} 
                      onChange={(e) => setResumeFile(e.target.files[0])}
                    />
                  </div>

                  <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                    <button 
                      type="submit" 
                      className="btn btn-primary" 
                      style={{ width: 'auto' }}
                      disabled={!resumeFile || resumeUploading}
                    >
                      {resumeUploading ? 'Uploading...' : 'Replace Resume PDF'}
                    </button>
                    {resumeFile && (
                      <button 
                        type="button" 
                        className="btn btn-secondary" 
                        onClick={() => setResumeFile(null)}
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* FORM MODAL COMPONENT */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={closeFormModal}>
          <div className="modal-content glass-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">
                {editItem ? 'Edit' : 'Add'} {modalType.charAt(0).toUpperCase() + modalType.slice(1)}
              </h3>
              <X size={20} className="modal-close" onClick={closeFormModal} />
            </div>

            {error && (
              <div className="error-alert">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            {/* A. PROJECT FORM */}
            {modalType === 'project' && (
              <form onSubmit={saveProject}>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="proj-id">Project Unique ID</label>
                    <input 
                      type="text" 
                      id="proj-id" 
                      className="form-input" 
                      placeholder="e.g. ecommerce"
                      value={projectForm.id}
                      onChange={(e) => setProjectForm({ ...projectForm, id: e.target.value })}
                      disabled={!!editItem}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="proj-title">Title</label>
                    <input 
                      type="text" 
                      id="proj-title" 
                      className="form-input" 
                      placeholder="e.g. Shopping Platform"
                      value={projectForm.title}
                      onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="proj-subtitle">Subtitle</label>
                  <input 
                    type="text" 
                    id="proj-subtitle" 
                    className="form-input" 
                    placeholder="Short description"
                    value={projectForm.subtitle}
                    onChange={(e) => setProjectForm({ ...projectForm, subtitle: e.target.value })}
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="proj-category">Category Name</label>
                    <input 
                      type="text" 
                      id="proj-category" 
                      className="form-input" 
                      placeholder="e.g. Web Applications"
                      value={projectForm.category}
                      onChange={(e) => setProjectForm({ ...projectForm, category: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="proj-filter">Category Filter Key</label>
                    <select 
                      id="proj-filter" 
                      className="form-input"
                      value={projectForm.filterCategory}
                      onChange={(e) => setProjectForm({ ...projectForm, filterCategory: e.target.value })}
                      required
                    >
                      <option value="web">Web Apps (web)</option>
                      <option value="tools">Tools (tools)</option>
                      <option value="open-source">Open Source (open-source)</option>
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="proj-icon">Lucide Icon name</label>
                    <input 
                      type="text" 
                      id="proj-icon" 
                      className="form-input" 
                      placeholder="e.g. shopping-bag, code, server"
                      value={projectForm.icon}
                      onChange={(e) => setProjectForm({ ...projectForm, icon: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="proj-gradient">Background Gradient CSS</label>
                    <input 
                      type="text" 
                      id="proj-gradient" 
                      className="form-input" 
                      value={projectForm.bgGradient}
                      onChange={(e) => setProjectForm({ ...projectForm, bgGradient: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="proj-tech">Technologies (Comma-separated)</label>
                  <input 
                    type="text" 
                    id="proj-tech" 
                    className="form-input" 
                    placeholder="HTML5, CSS3, React, Node.js"
                    value={projectForm.tech}
                    onChange={(e) => setProjectForm({ ...projectForm, tech: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="proj-problem">The Problem</label>
                  <textarea 
                    id="proj-problem" 
                    className="form-input" 
                    style={{ height: '80px', resize: 'vertical' }}
                    value={projectForm.problem}
                    onChange={(e) => setProjectForm({ ...projectForm, problem: e.target.value })}
                    required
                  ></textarea>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="proj-solution">The Solution</label>
                  <textarea 
                    id="proj-solution" 
                    className="form-input" 
                    style={{ height: '80px', resize: 'vertical' }}
                    value={projectForm.solution}
                    onChange={(e) => setProjectForm({ ...projectForm, solution: e.target.value })}
                    required
                  ></textarea>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="proj-features">Key Features (One feature per line)</label>
                  <textarea 
                    id="proj-features" 
                    className="form-input" 
                    style={{ height: '100px', resize: 'vertical' }}
                    placeholder="Feature 1&#10;Feature 2&#10;Feature 3"
                    value={projectForm.features}
                    onChange={(e) => setProjectForm({ ...projectForm, features: e.target.value })}
                    required
                  ></textarea>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="proj-live">Live Demo URL</label>
                    <input 
                      type="text" 
                      id="proj-live" 
                      className="form-input" 
                      placeholder="https://..."
                      value={projectForm.liveUrl}
                      onChange={(e) => setProjectForm({ ...projectForm, liveUrl: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="proj-code">Source Code URL</label>
                    <input 
                      type="text" 
                      id="proj-code" 
                      className="form-input" 
                      placeholder="https://github.com/..."
                      value={projectForm.codeUrl}
                      onChange={(e) => setProjectForm({ ...projectForm, codeUrl: e.target.value })}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '2rem' }}>
                  <button type="button" className="btn btn-secondary" onClick={closeFormModal}>Cancel</button>
                  <button type="submit" className="btn btn-primary" style={{ width: 'auto' }}>Save Project</button>
                </div>
              </form>
            )}

            {/* B. SKILL FORM */}
            {modalType === 'skill' && (
              <form onSubmit={saveSkill}>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="skill-name">Skill Name</label>
                    <input 
                      type="text" 
                      id="skill-name" 
                      className="form-input" 
                      placeholder="e.g. Frontend Development"
                      value={skillForm.name}
                      onChange={(e) => setSkillForm({ ...skillForm, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="skill-type">Type</label>
                    <select 
                      id="skill-type" 
                      className="form-input"
                      value={skillForm.type}
                      onChange={(e) => setSkillForm({ ...skillForm, type: e.target.value })}
                      required
                    >
                      <option value="proficiency">Development Proficiency (Progress Bar)</option>
                      <option value="technology">Technology (Grid Card)</option>
                    </select>
                  </div>
                </div>

                {skillForm.type === 'proficiency' ? (
                  <div className="form-group">
                    <label className="form-label" htmlFor="skill-percent">Skill Percentage (0 - 100)</label>
                    <input 
                      type="number" 
                      id="skill-percent" 
                      className="form-input" 
                      placeholder="e.g. 90"
                      min="0"
                      max="100"
                      value={skillForm.percentage}
                      onChange={(e) => setSkillForm({ ...skillForm, percentage: e.target.value })}
                      required
                    />
                  </div>
                ) : (
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label" htmlFor="skill-desc">Description (Sub-label)</label>
                      <input 
                        type="text" 
                        id="skill-desc" 
                        className="form-input" 
                        placeholder="e.g. Structure & SEO"
                        value={skillForm.description}
                        onChange={(e) => setSkillForm({ ...skillForm, description: e.target.value })}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label" htmlFor="skill-icon">Lucide Icon name</label>
                      <input 
                        type="text" 
                        id="skill-icon" 
                        className="form-input" 
                        placeholder="e.g. html5, code, database"
                        value={skillForm.icon}
                        onChange={(e) => setSkillForm({ ...skillForm, icon: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                )}

                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '2rem' }}>
                  <button type="button" className="btn btn-secondary" onClick={closeFormModal}>Cancel</button>
                  <button type="submit" className="btn btn-primary" style={{ width: 'auto' }}>Save Skill</button>
                </div>
              </form>
            )}

            {/* C. BLOG FORM */}
            {modalType === 'blog' && (
              <form onSubmit={saveBlog}>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="blog-id">Blog Post ID (Slug)</label>
                    <input 
                      type="text" 
                      id="blog-id" 
                      className="form-input" 
                      placeholder="e.g. mastering-css-grid"
                      value={blogForm.id}
                      onChange={(e) => setBlogForm({ ...blogForm, id: e.target.value })}
                      disabled={!!editItem}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="blog-title">Title</label>
                    <input 
                      type="text" 
                      id="blog-title" 
                      className="form-input" 
                      placeholder="e.g. CSS Grid Tutorial"
                      value={blogForm.title}
                      onChange={(e) => setBlogForm({ ...blogForm, title: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="blog-date">Publish Date</label>
                    <input 
                      type="text" 
                      id="blog-date" 
                      className="form-input" 
                      value={blogForm.date}
                      onChange={(e) => setBlogForm({ ...blogForm, date: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="blog-read">Read Time</label>
                    <input 
                      type="text" 
                      id="blog-read" 
                      className="form-input" 
                      placeholder="e.g. 5 min read"
                      value={blogForm.readTime}
                      onChange={(e) => setBlogForm({ ...blogForm, readTime: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="blog-tags">Tags (Comma-separated)</label>
                  <input 
                    type="text" 
                    id="blog-tags" 
                    className="form-input" 
                    placeholder="CSS, Frontend, Web Dev"
                    value={blogForm.tags}
                    onChange={(e) => setBlogForm({ ...blogForm, tags: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="blog-excerpt">Excerpt (Summary)</label>
                  <textarea 
                    id="blog-excerpt" 
                    className="form-input" 
                    style={{ height: '70px', resize: 'vertical' }}
                    value={blogForm.excerpt}
                    onChange={(e) => setBlogForm({ ...blogForm, excerpt: e.target.value })}
                    required
                  ></textarea>
                </div>

                {/* Blog Content Sections Builder */}
                <div className="form-group">
                  <label className="form-label">Article Body Content Sections</label>
                  <div className="blog-sections-builder">
                    {blogForm.body.map((section, index) => (
                      <div key={index} className="blog-section-item">
                        {blogForm.body.length > 1 && (
                          <X size={16} className="blog-section-remove" onClick={() => removeBlogBodySection(index)} title="Remove section" />
                        )}
                        
                        <div className="form-row" style={{ marginBottom: '0.8rem', gridTemplateColumns: section.type === 'code' ? 'repeat(2, 1fr)' : '1fr' }}>
                          <div className="form-group" style={{ marginBottom: 0 }}>
                            <span className="tag-badge" style={{ textTransform: 'capitalize', fontSize: '0.85rem' }}>
                              {section.type === 'heading-2' ? 'Heading (H2)' : section.type}
                            </span>
                          </div>
                          {section.type === 'code' && (
                            <div className="form-group" style={{ marginBottom: 0 }}>
                              <input 
                                type="text" 
                                className="form-input" 
                                style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }} 
                                placeholder="Code Language (e.g. css, javascript)"
                                value={section.language}
                                onChange={(e) => handleBlogBodyChange(index, 'language', e.target.value)}
                              />
                            </div>
                          )}
                        </div>

                        <textarea 
                          className="form-input" 
                          style={{ height: section.type === 'paragraph' ? '90px' : '60px', fontFamily: section.type === 'code' ? 'monospace' : 'inherit', fontSize: '0.9rem' }}
                          placeholder={
                            section.type === 'paragraph' ? 'Write paragraph text here...' :
                            section.type === 'heading-2' ? 'Enter heading text...' : 'Write code snippet here...'
                          }
                          value={section.text}
                          onChange={(e) => handleBlogBodyChange(index, 'text', e.target.value)}
                          required
                        ></textarea>
                      </div>
                    ))}

                    <div className="blog-section-actions">
                      <button type="button" className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem', display: 'flex', gap: '0.2rem' }} onClick={() => addBlogBodySection('paragraph')}>
                        <Plus size={14} /> Add Paragraph
                      </button>
                      <button type="button" className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem', display: 'flex', gap: '0.2rem' }} onClick={() => addBlogBodySection('heading-2')}>
                        <Plus size={14} /> Add Heading H2
                      </button>
                      <button type="button" className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem', display: 'flex', gap: '0.2rem' }} onClick={() => addBlogBodySection('code')}>
                        <Code size={14} /> Add Code Block
                      </button>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '2rem' }}>
                  <button type="button" className="btn btn-secondary" onClick={closeFormModal}>Cancel</button>
                  <button type="submit" className="btn btn-primary" style={{ width: 'auto' }}>Save Blog Post</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
