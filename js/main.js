// Centralized configuration for the portfolio
window.PORTFOLIO_CONFIG = {
  // Replace this with your actual Formspree Form ID (e.g., "xkgwzryq") to enable form submissions
  FORMSPREE_ID: 'YOUR_FORMSPREE_FORM_ID'
};

document.addEventListener('DOMContentLoaded', () => {
  // Initialize general hooks
  initPreloader();
  initTheme();
  initNavbar();
  initCustomCursor();
  initExternalLibraries();
  highlightActiveLink();
  initResumeModal();
  initNewsletter();
  initPWA();
});

/* --- Preloader --- */
function initPreloader() {
  const preloader = document.querySelector('.preloader');
  if (!preloader) return;

  const hidePreloader = () => {
    setTimeout(() => {
      preloader.classList.add('fade-out');
      setTimeout(() => {
        preloader.remove();
      }, 500);
    }, 300);
  };

  if (document.readyState === 'complete') {
    hidePreloader();
  } else {
    window.addEventListener('load', hidePreloader);
  }
}

/* --- Dark/Light Mode Theme Toggle --- */
function initTheme() {
  const themeToggleBtn = document.querySelector('.theme-toggle-btn');
  const body = document.body;

  // Check stored theme
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'light') {
    body.classList.add('light-mode');
  } else {
    body.classList.remove('light-mode');
  }

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      body.classList.toggle('light-mode');
      
      if (body.classList.contains('light-mode')) {
        localStorage.setItem('theme', 'light');
      } else {
        localStorage.setItem('theme', 'dark');
      }
    });
  }
}

/* --- Sticky Header & Mobile Navigation --- */
function initNavbar() {
  const header = document.querySelector('.header');
  const mobileNavToggle = document.querySelector('.mobile-nav-toggle');
  const body = document.body;
  const navLinks = document.querySelectorAll('.nav-link');

  // Sticky navbar
  window.addEventListener('scroll', () => {
    if (window.scrollY > 20) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  // Mobile navigation drawer toggle
  if (mobileNavToggle) {
    mobileNavToggle.addEventListener('click', () => {
      body.classList.toggle('mobile-nav-active');
    });
  }

  // Close mobile navigation when a link is clicked
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (body.classList.contains('mobile-nav-active')) {
        body.classList.remove('mobile-nav-active');
      }
    });
  });

  // Close menu when clicking outside of navbar menu
  document.addEventListener('click', (event) => {
    const navLinksContainer = document.querySelector('.nav-links');
    if (body.classList.contains('mobile-nav-active') && 
        navLinksContainer && 
        mobileNavToggle &&
        !navLinksContainer.contains(event.target) && 
        !mobileNavToggle.contains(event.target)) {
      body.classList.remove('mobile-nav-active');
    }
  });
}

/* --- Custom Cursor --- */
function initCustomCursor() {
  const cursor = document.querySelector('.custom-cursor');
  const cursorDot = document.querySelector('.custom-cursor-dot');
  
  if (!cursor || !cursorDot) return;

  // Custom cursor should only show on desktop (fine pointing devices)
  if (window.matchMedia('(pointer: fine)').matches) {
    cursor.style.display = 'block';
    cursorDot.style.display = 'block';

    let mouseX = 0;
    let mouseY = 0;
    let cursorX = 0;
    let cursorY = 0;
    
    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      
      // Instantly position the dot
      cursorDot.style.left = `${mouseX}px`;
      cursorDot.style.top = `${mouseY}px`;
    });

    // Animate outer cursor circle with interpolation (delay)
    function animateCursor() {
      const dx = mouseX - cursorX;
      const dy = mouseY - cursorY;
      
      cursorX += dx * 0.15;
      cursorY += dy * 0.15;
      
      cursor.style.left = `${cursorX}px`;
      cursor.style.top = `${cursorY}px`;
      
      requestAnimationFrame(animateCursor);
    }
    animateCursor();

    // Hover states for links and interactive targets
    const hoverTargets = 'a, button, .btn, .social-icon, .theme-toggle-btn, .filter-btn, .project-card, .blog-card';
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest(hoverTargets)) {
        cursor.classList.add('hovered');
      }
    });
    
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest(hoverTargets)) {
        cursor.classList.remove('hovered');
      }
    });
  }
}

/* --- Highlight Active Navigation Link --- */
function highlightActiveLink() {
  const currentPath = window.location.pathname;
  const page = currentPath.substring(currentPath.lastIndexOf('/') + 1);
  const navLinks = document.querySelectorAll('.nav-link');

  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (href === page || (page === '' && href === 'index.html')) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

/* --- Hook libraries --- */
function initExternalLibraries() {
  // Initialize Lucide Icons if loaded
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  // Initialize AOS (Animate on Scroll) if loaded
  if (typeof AOS !== 'undefined') {
    AOS.init({
      duration: 800,
      once: true,
      offset: 100,
      easing: 'ease-out-cubic'
    });
  }
}

/* --- Resume Preview Modal --- */
function initResumeModal() {
  const modal = document.querySelector('.resume-modal');
  const openBtns = document.querySelectorAll('.view-resume-btn');
  const closeBtn = document.querySelector('.resume-modal-close-btn');

  if (!modal) return;

  openBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
    });
  });

  const closeModal = () => {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  };

  if (closeBtn) {
    closeBtn.addEventListener('click', closeModal);
  }

  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeModal();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) {
      closeModal();
    }
  });
}

/* --- Premium Newsletter Subscription --- */
function initNewsletter() {
  const forms = document.querySelectorAll('.newsletter-form');
  
  forms.forEach(form => {
    form.removeAttribute('onsubmit');
    
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const emailInput = form.querySelector('.newsletter-input');
      if (!emailInput || !emailInput.value.trim()) return;

      const formspreeId = (window.PORTFOLIO_CONFIG && window.PORTFOLIO_CONFIG.FORMSPREE_ID) || 'YOUR_FORMSPREE_FORM_ID';
      const formAction = `https://formspree.io/f/${formspreeId}`;
      const isPlaceholder = formspreeId === 'YOUR_FORMSPREE_FORM_ID';

      if (isPlaceholder) {
        showNewsletterDemoWarning();
        form.reset();
        return;
      }

      const submitBtn = form.querySelector('button[type="submit"]');
      const originalBtnText = submitBtn ? submitBtn.innerHTML : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<div class="btn-spinner" style="margin: 0 auto; width: 14px; height: 14px;"></div>';
      }

      fetch(formAction, {
        method: 'POST',
        body: JSON.stringify({ email: emailInput.value.trim() }),
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      })
      .then(response => {
        if (response.ok) {
          showNewsletterSuccess();
          form.reset();
        } else {
          return response.json().then(data => {
            throw new Error(data.error || 'Server rejected subscription.');
          }).catch(() => {
            throw new Error('Server submission error.');
          });
        }
      })
      .catch(error => {
        console.error('Newsletter submission error:', error);
        showNewsletterError(error.message);
      })
      .finally(() => {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnText;
        }
      });
    });
  });

  function showNewsletterSuccess() {
    const successOverlay = document.createElement('div');
    successOverlay.className = 'form-success-overlay';
    successOverlay.innerHTML = `
      <div class="success-card glass-card animate-float" style="max-width: 420px; padding: 3rem 2rem; text-align: center; border-radius: 24px; background-color: var(--bg-secondary);">
        <div class="checkmark-circle">
          <svg class="checkmark-svg" viewBox="0 0 52 52">
            <circle class="checkmark-circle-path" cx="26" cy="26" r="25" fill="none"/>
            <path class="checkmark-kick-path" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8"/>
          </svg>
        </div>
        <h3>Successfully Subscribed!</h3>
        <p>You have joined the newsletter. Get ready for modern web development insights and project updates in your inbox.</p>
        <button class="btn btn-primary close-newsletter-success-btn" style="margin-top: 1rem; width: 100%;">Awesome!</button>
      </div>
    `;
    setupOverlayListeners(successOverlay, '.close-newsletter-success-btn');
  }

  function showNewsletterError(message) {
    const errorOverlay = document.createElement('div');
    errorOverlay.className = 'form-success-overlay';
    errorOverlay.innerHTML = `
      <div class="success-card glass-card animate-float" style="max-width: 420px; padding: 3rem 2rem; text-align: center; border-radius: 24px; background-color: var(--bg-secondary); border-color: rgba(239, 68, 68, 0.3);">
        <div class="checkmark-circle" style="background-color: rgba(239, 68, 68, 0.1); border-color: #ef4444;">
          <svg class="checkmark-svg" viewBox="0 0 52 52" style="stroke: #ef4444;">
            <circle cx="26" cy="26" r="25" fill="none" style="stroke: #ef4444; stroke-width: 2;"/>
            <path d="M16 16 L36 36 M36 16 L16 36" fill="none" style="stroke-width: 4; stroke-linecap: round;"/>
          </svg>
        </div>
        <h3 style="color: #ef4444;">Subscription Failed</h3>
        <p style="margin-bottom: 1.5rem;">${message || 'There was an issue subscribing to the newsletter. Please verify your email or try again later.'}</p>
        <button class="btn btn-primary close-newsletter-error-btn" style="background: #ef4444; border-color: #ef4444; color: white; margin-top: 1rem; width: 100%;">Dismiss</button>
      </div>
    `;
    setupOverlayListeners(errorOverlay, '.close-newsletter-error-btn');
  }

  function showNewsletterDemoWarning() {
    const warningOverlay = document.createElement('div');
    warningOverlay.className = 'form-success-overlay';
    warningOverlay.innerHTML = `
      <div class="success-card glass-card animate-float" style="max-width: 420px; padding: 3rem 2rem; text-align: center; border-radius: 24px; background-color: var(--bg-secondary); border-color: rgba(245, 158, 11, 0.3);">
        <div class="checkmark-circle" style="background-color: rgba(245, 158, 11, 0.1); border-color: #f59e0b;">
          <svg class="checkmark-svg" viewBox="0 0 52 52" style="stroke: #f59e0b;">
            <path d="M26 8 L44 40 L8 40 Z M26 18 L26 30 M26 35 L26 37" fill="none" style="stroke-width: 3; stroke-linecap: round; stroke-linejoin: round;"/>
          </svg>
        </div>
        <h3 style="color: #f59e0b;">Demo Mode Active</h3>
        <p style="margin-bottom: 1.5rem;">Email validated successfully! However, the newsletter form is using a placeholder Formspree ID. Please set a valid Formspree endpoint in the footer form action to receive actual subscriber lists.</p>
        <button class="btn btn-primary close-newsletter-warning-btn" style="background: #f59e0b; border-color: #f59e0b; color: white; margin-top: 1rem; width: 100%;">Dismiss</button>
      </div>
    `;
    setupOverlayListeners(warningOverlay, '.close-newsletter-warning-btn');
  }

  function setupOverlayListeners(overlay, closeButtonSelector) {
    document.body.appendChild(overlay);
    document.body.style.overflow = 'hidden';

    const closeBtn = overlay.querySelector(closeButtonSelector);
    const closeOverlay = () => {
      overlay.remove();
      document.body.style.overflow = '';
      document.removeEventListener('keydown', closeOnEsc);
    };

    closeBtn.addEventListener('click', closeOverlay);

    const closeOnEsc = (event) => {
      if (event.key === 'Escape') {
        closeOverlay();
      }
    };
    document.addEventListener('keydown', closeOnEsc);

    overlay.addEventListener('click', (event) => {
      if (event.target === overlay) {
        closeOverlay();
      }
    });
  }
}

/* --- PWA Service Worker Registration --- */
function initPWA() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      // Register sw.js relative to host root
      navigator.serviceWorker.register('./sw.js')
        .then((registration) => {
          console.log('[Service Worker] Registered successfully with scope:', registration.scope);
        })
        .catch((error) => {
          console.error('[Service Worker] Registration failed:', error);
        });
    });
  }
}

