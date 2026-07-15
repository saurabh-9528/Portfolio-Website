window.initProjectFilters = () => {
  const filterButtons = document.querySelectorAll('.filter-btn');
  
  // Clone filter buttons to remove any old listeners if this is run multiple times
  filterButtons.forEach(button => {
    const newBtn = button.cloneNode(true);
    button.parentNode.replaceChild(newBtn, button);
  });

  const activeButtons = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  if (activeButtons.length === 0 || projectCards.length === 0) return;

  activeButtons.forEach(button => {
    button.addEventListener('click', () => {
      // Toggle active class on buttons
      activeButtons.forEach(btn => btn.classList.remove('active'));
      button.classList.add('active');

      const filterValue = button.getAttribute('data-filter');
      const currentCards = document.querySelectorAll('.project-card');

      currentCards.forEach(card => {
        // First, start transition out
        card.classList.add('filtering-out');

        setTimeout(() => {
          const cardCategory = card.getAttribute('data-category');

          if (filterValue === 'all' || cardCategory === filterValue) {
            card.style.display = 'block';
            // Trigger browser reflow to enable transition in
            card.offsetHeight; 
            card.classList.remove('filtering-out');
            card.classList.add('filtering-in');
          } else {
            card.style.display = 'none';
            card.classList.remove('filtering-in');
          }
        }, 300);
      });
    });
  });
};

// Autostart on DOM load as fallback
document.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => {
    if (document.querySelectorAll('.project-card').length > 0) {
      window.initProjectFilters();
    }
  }, 100);
});
