document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('project-title');
  if (!container) return;

  // Extract ID from query param
  const urlParams = new URLSearchParams(window.location.search);
  const projectId = urlParams.get('id');

  if (!projectId) {
    renderErrorState('Missing project identification parameter.');
    return;
  }

  fetch((window.API_BASE || '') + `/api/projects/${projectId}`)
    .then(response => {
      if (!response.ok) throw new Error('The requested case study was not found.');
      return response.json();
    })
    .then(project => {
      renderProjectDetail(project);
    })
    .catch(error => {
      console.error(error);
      renderErrorState(error.message || 'Failed to fetch the projects database. Check server connection.');
    });

  function renderProjectDetail(project) {
    // Page Title
    document.title = `${project.title} Case Study | Saurabh - Portfolio`;
    
    // Header
    document.getElementById('project-title').textContent = project.title;
    document.getElementById('project-subtitle').textContent = project.subtitle;
    document.getElementById('project-category').textContent = project.category;

    // Visual Banner details
    const banner = document.getElementById('project-visual-banner');
    if (banner) {
      banner.style.background = project.bgGradient;
    }
    const iconEl = document.getElementById('project-hero-icon');
    if (iconEl && project.icon) {
      iconEl.setAttribute('data-lucide', project.icon);
    }

    // Problem & Solution
    document.getElementById('project-problem').textContent = project.problem;
    document.getElementById('project-solution').textContent = project.solution;

    // Features
    const featuresList = document.getElementById('project-features');
    if (featuresList) {
      featuresList.innerHTML = project.features.map(feat => `
        <li style="display: flex; gap: 0.75rem; align-items: flex-start; margin-bottom: 0.5rem;">
          <i data-lucide="check" style="width: 18px; height: 18px; color: var(--accent-secondary); flex-shrink: 0; margin-top: 0.15rem;"></i>
          <span>${feat}</span>
        </li>
      `).join('');
    }

    // Tech stack tags
    const techContainer = document.getElementById('project-tech-tags');
    if (techContainer) {
      techContainer.innerHTML = project.tech.map(t => `<span class="project-tag">${t}</span>`).join('');
    }

    // Action buttons
    const liveBtn = document.getElementById('project-live-btn');
    if (liveBtn) {
      liveBtn.href = project.liveUrl;
    }
    const codeBtn = document.getElementById('project-code-btn');
    if (codeBtn) {
      codeBtn.href = project.codeUrl;
    }

    // Re-initialize dynamic Lucide icons inside loaded elements
    if (typeof lucide !== 'undefined') {
      lucide.createIcons();
    }
  }

  function renderErrorState(message) {
    const mainSection = document.querySelector('main .container');
    if (mainSection) {
      mainSection.innerHTML = `
        <div class="error-state-box" style="text-align: center; padding: 5rem 2rem; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1.5rem;">
          <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-alert-circle error-icon"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12" y1="16" y2="16.01"/></svg>
          <h3 style="font-family: var(--font-headings); font-size: 1.8rem; font-weight: 600;">Case Study Load Error</h3>
          <p style="color: var(--text-secondary); max-width: 450px; line-height: 1.6;">${message}</p>
          <a href="projects.html" class="btn btn-primary" style="margin-top: 1rem;">Return to Projects</a>
        </div>
      `;
      if (typeof lucide !== 'undefined') {
        lucide.createIcons();
      }
    }
  }
});
