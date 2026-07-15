document.addEventListener('DOMContentLoaded', () => {
  const typedTarget = document.querySelector('#typed-text');
  if (!typedTarget) return;

  const roles = [
    "Full Stack Developer",
    "Creative Problem Solver",
    "Open Source Contributor",
    "UI/UX Enthusiast"
  ];

  // Try using Typed.js from CDN
  if (typeof Typed !== 'undefined') {
    new Typed('#typed-text', {
      strings: roles,
      typeSpeed: 60,
      backSpeed: 40,
      backDelay: 2000,
      loop: true,
      showCursor: true,
      cursorChar: '|'
    });
  } else {
    // Vanilla fallback if the CDN fails or is offline
    let currentRoleIdx = 0;
    let currentCharIdx = 0;
    let isDeleting = false;
    let typingSpeed = 100;

    function type() {
      const currentRole = roles[currentRoleIdx];
      
      if (isDeleting) {
        typedTarget.textContent = currentRole.substring(0, currentCharIdx - 1);
        currentCharIdx--;
        typingSpeed = 50;
      } else {
        typedTarget.textContent = currentRole.substring(0, currentCharIdx + 1);
        currentCharIdx++;
        typingSpeed = 100;
      }

      // Add simple caret blinking in fallback mode
      typedTarget.innerHTML += `<span class="typed-cursor">|</span>`;

      if (!isDeleting && currentCharIdx === currentRole.length) {
        isDeleting = true;
        typingSpeed = 2000; // Delay at end of sentence
      } else if (isDeleting && currentCharIdx === 0) {
        isDeleting = false;
        currentRoleIdx = (currentRoleIdx + 1) % roles.length;
        typingSpeed = 500; // Small delay before typing next
      }

      setTimeout(type, typingSpeed);
    }
    
    // Start fallback typing animation
    type();
  }
});
