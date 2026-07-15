document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const nameInput = document.getElementById('name');
  const emailInput = document.getElementById('email');
  const subjectInput = document.getElementById('subject');
  const messageInput = document.getElementById('message');
  const submitBtn = form.querySelector('button[type="submit"]');

  // Listeners for real-time validation
  nameInput.addEventListener('input', () => validateField(nameInput, nameInput.value.trim().length >= 2, 'Name must be at least 2 characters.'));
  emailInput.addEventListener('input', () => validateField(emailInput, isValidEmail(emailInput.value.trim()), 'Please enter a valid email address.'));
  subjectInput.addEventListener('input', () => validateField(subjectInput, subjectInput.value.trim().length >= 3, 'Subject must be at least 3 characters.'));
  messageInput.addEventListener('input', () => validateField(messageInput, messageInput.value.trim().length >= 10, 'Message must be at least 10 characters.'));

  // Form submission handler
  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const isNameValid = validateField(nameInput, nameInput.value.trim().length >= 2, 'Name must be at least 2 characters.');
    const isEmailValid = validateField(emailInput, isValidEmail(emailInput.value.trim()), 'Please enter a valid email address.');
    const isSubjectValid = validateField(subjectInput, subjectInput.value.trim().length >= 3, 'Subject must be at least 3 characters.');
    const isMessageValid = validateField(messageInput, messageInput.value.trim().length >= 10, 'Message must be at least 10 characters.');

    if (isNameValid && isEmailValid && isSubjectValid && isMessageValid) {
      submitForm();
    }
  });

  // Helpers for validation
  function validateField(inputElement, condition, errorMessage) {
    const formGroup = inputElement.closest('.form-group');
    const errorDisplay = formGroup.querySelector('.error-message');

    if (!condition) {
      formGroup.classList.add('error');
      formGroup.classList.remove('success');
      if (errorDisplay) {
        errorDisplay.textContent = errorMessage;
      }
      return false;
    } else {
      formGroup.classList.remove('error');
      formGroup.classList.add('success');
      if (errorDisplay) {
        errorDisplay.textContent = '';
      }
      return true;
    }
  }

  function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Handle Fetch request to backend MongoDB API
  function submitForm() {
    const formAction = (window.API_BASE || '') + '/api/contact';

    const originalBtnText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = `
      <span>Sending...</span>
      <div class="btn-spinner"></div>
    `;

    const formData = new FormData(form);
    const formObject = {};
    formData.forEach((value, key) => {
      formObject[key] = value;
    });

    fetch(formAction, {
      method: 'POST',
      body: JSON.stringify(formObject),
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    })
    .then(response => {
      if (response.ok) {
        showSuccessMessage();
        form.reset();
        resetFormGroups();
      } else {
        return response.json().then(data => {
          throw new Error(data.message || 'Server rejected submission.');
        }).catch(() => {
          throw new Error('Server submission error.');
        });
      }
    })
    .catch(error => {
      console.error('Contact Form submission error:', error);
      showErrorMessage(error.message);
    })
    .finally(() => {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnText;
    });
  }

  function resetFormGroups() {
    const formGroups = form.querySelectorAll('.form-group');
    formGroups.forEach(group => {
      group.classList.remove('success');
      group.classList.remove('error');
    });
  }

  function showSuccessMessage() {
    const successOverlay = document.createElement('div');
    successOverlay.className = 'form-success-overlay';
    successOverlay.innerHTML = `
      <div class="success-card glass-card animate-float">
        <div class="checkmark-circle">
          <svg class="checkmark-svg" viewBox="0 0 52 52">
            <circle class="checkmark-circle-path" cx="26" cy="26" r="25" fill="none"/>
            <path class="checkmark-kick-path" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8"/>
          </svg>
        </div>
        <h3>Message Sent!</h3>
        <p>Thank you for reaching out. I'll get back to you within 24 hours.</p>
        <button class="btn btn-primary close-success-btn" style="width: 100%;">Dismiss</button>
      </div>
    `;

    document.body.appendChild(successOverlay);
    document.body.style.overflow = 'hidden';

    const closeBtn = successOverlay.querySelector('.close-success-btn');
    closeBtn.addEventListener('click', () => {
      successOverlay.remove();
      document.body.style.overflow = '';
    });
  }

  function showErrorMessage(message) {
    const errorOverlay = document.createElement('div');
    errorOverlay.className = 'form-success-overlay';
    errorOverlay.innerHTML = `
      <div class="success-card glass-card animate-float" style="border-color: rgba(239, 68, 68, 0.3);">
        <div class="checkmark-circle" style="background-color: rgba(239, 68, 68, 0.1); border-color: #ef4444;">
          <svg class="checkmark-svg" viewBox="0 0 52 52" style="stroke: #ef4444;">
            <circle cx="26" cy="26" r="25" fill="none" style="stroke: #ef4444; stroke-width: 2;"/>
            <path d="M16 16 L36 36 M36 16 L16 36" fill="none" style="stroke-width: 4; stroke-linecap: round;"/>
          </svg>
        </div>
        <h3 style="color: #ef4444;">Submission Failed</h3>
        <p style="margin-bottom: 1.5rem;">${message || 'There was an issue sending your message. Please verify your connection or try again later.'}</p>
        <button class="btn btn-primary close-error-btn" style="background: #ef4444; border-color: #ef4444; color: white; width: 100%;">Dismiss</button>
      </div>
    `;

    document.body.appendChild(errorOverlay);
    document.body.style.overflow = 'hidden';

    const closeBtn = errorOverlay.querySelector('.close-error-btn');
    closeBtn.addEventListener('click', () => {
      errorOverlay.remove();
      document.body.style.overflow = '';
    });
  }

  function showDemoWarningMessage() {
    const warningOverlay = document.createElement('div');
    warningOverlay.className = 'form-success-overlay';
    warningOverlay.innerHTML = `
      <div class="success-card glass-card animate-float" style="border-color: rgba(245, 158, 11, 0.3);">
        <div class="checkmark-circle" style="background-color: rgba(245, 158, 11, 0.1); border-color: #f59e0b;">
          <svg class="checkmark-svg" viewBox="0 0 52 52" style="stroke: #f59e0b;">
            <path d="M26 8 L44 40 L8 40 Z M26 18 L26 30 M26 35 L26 37" fill="none" style="stroke-width: 3; stroke-linecap: round; stroke-linejoin: round;"/>
          </svg>
        </div>
        <h3 style="color: #f59e0b;">Demo Mode Active</h3>
        <p style="margin-bottom: 1.5rem;">Validation was successful! However, your form action is currently using a placeholder ID (<code>YOUR_FORMSPREE_FORM_ID</code>). Please set a valid Formspree endpoint in <code>contact.html</code> to receive actual email submissions.</p>
        <button class="btn btn-primary close-warning-btn" style="background: #f59e0b; border-color: #f59e0b; color: white; width: 100%;">Dismiss</button>
      </div>
    `;

    document.body.appendChild(warningOverlay);
    document.body.style.overflow = 'hidden';

    const closeBtn = warningOverlay.querySelector('.close-warning-btn');
    closeBtn.addEventListener('click', () => {
      warningOverlay.remove();
      document.body.style.overflow = '';
    });
  }
});
