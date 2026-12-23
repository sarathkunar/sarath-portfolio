/**
 * script.js
 * Core portfolio configuration, navigation, filtering, project modals,
 * resume download verification, and real contact form validation.
 */

(function () {
  'use strict';

  /**
   * PORTFOLIO_CONFIG
   * Update these paths and URLs when deploying or adding live links.
   */
  const PORTFOLIO_CONFIG = {
    resumePath: 'https://drive.google.com/file/d/1gQ7qrrD72zYyWSZmoRCbPOT1u818LqTT/view?usp=drivesdk',
    contactEmail: 'sarathkumarm478@gmail.com',
    // Optional form backend URL (e.g. Formspree or Web3Forms endpoint).
    // Leave empty to use validated mailto: fallback without faking delivery.
    contactEndpoint: '',
    socials: {
      github: 'https://github.com/sarathkunar',
      linkedin: 'https://www.linkedin.com/in/sharath-kumar-m-2888362a1',
    },
    projects: {
      crop: {
        category: 'PROJECT 01 // MACHINE LEARNING | PYTHON',
        title: 'Crop Recommendation System',
        description:
          'Developed a Machine Learning application that recommends suitable crops based on soil nutrient values and environmental conditions.',
        inputs: ['Nitrogen (N)', 'Phosphorus (P)', 'Potassium (K)', 'Temperature', 'Humidity', 'pH', 'Rainfall'],
        features: [
          'Soil parameter analysis',
          'Crop recommendation',
          'Machine Learning prediction',
          'Interactive user interface',
        ],
        stack: ['Python', 'Machine Learning', 'Random Forest', 'Flask', 'HTML', 'CSS', 'JavaScript'],
        liveUrl: 'https://crop-recommendation-system-shara5.vercel.app/',
        githubUrl: 'https://github.com/sarathkunar/Crop-Recommendation-System',
      },
      car: {
        category: 'PROJECT 02 // MACHINE LEARNING | PYTHON',
        title: 'Car Price Prediction System',
        description:
          'Developed a Machine Learning application to estimate used-car resale prices based on vehicle specifications and other important features.',
        inputs: ['Linear Regression', 'Decision Tree', 'Random Forest', 'XGBoost'],
        inputsLabel: 'Algorithms Evaluated',
        features: [
          'Vehicle information input',
          'Data preprocessing',
          'Price prediction',
          'Exploratory Data Analysis',
        ],
        stack: ['Python', 'Machine Learning', 'Flask', 'HTML', 'CSS', 'JavaScript'],
        liveUrl: 'https://carprice123.onrender.com/',
        githubUrl: 'https://github.com/sarathkunar/carprice123',
      },
    },
  };

  /* ==================== TOAST HELPER ==================== */
  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 4500);
  }

  /* ==================== HEADER & SMOOTH NAVIGATION ==================== */
  function initNavigation() {
    const header = document.getElementById('site-header');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('main section[id]');
    const transitionOverlay = document.getElementById('page-transition');

    let lastScrollY = window.scrollY || 0;
    let ticking = false;

    function updateHeaderOnScroll() {
      if (!header) return;
      const currentY = Math.max(0, window.scrollY || 0);
      const delta = currentY - lastScrollY;
      const menuOpen = document.body.classList.contains('menu-open');

      // Condense into compact floating royal pill bar once scrolled past hero top
      if (currentY > 40) {
        header.classList.add('is-scrolled');
      } else {
        header.classList.remove('is-scrolled');
        header.classList.remove('is-hidden');
        document.documentElement.dataset.scrollDir = 'top';
        lastScrollY = currentY;
        return;
      }

      // Apply hysteresis so tiny wheel jitters don't flicker the navbar
      if (Math.abs(delta) >= 6) {
        if (delta > 0 && currentY > 140 && !menuOpen) {
          header.classList.add('is-hidden');
          document.documentElement.dataset.scrollDir = 'down';
        } else if (delta < 0) {
          header.classList.remove('is-hidden');
          document.documentElement.dataset.scrollDir = 'up';
        }
        lastScrollY = currentY;
      }
    }

    function onScrollHeader() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        updateHeaderOnScroll();
        ticking = false;
      });
    }

    updateHeaderOnScroll();
    window.addEventListener('scroll', onScrollHeader, { passive: true });

    // Active section indicator via IntersectionObserver
    if (sections.length && navLinks.length) {
      const sectionObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = entry.target.getAttribute('id');
              navLinks.forEach((link) => {
                link.classList.toggle('is-active', link.getAttribute('data-section') === id);
              });
            }
          });
        },
        { rootMargin: '-40% 0px -50% 0px', threshold: 0.01 }
      );

      sections.forEach((section) => sectionObserver.observe(section));
    }

    // Smooth anchor navigation with subtle transition pulse
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const href = anchor.getAttribute('href');
        if (!href || href === '#') return;
        const target = document.querySelector(href);
        if (!target) return;

        e.preventDefault();
        closeMobileMenu();

        if (transitionOverlay) {
          transitionOverlay.classList.add('is-active');
          setTimeout(() => {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            transitionOverlay.classList.remove('is-active');
          }, 140);
        } else {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  /* ==================== MOBILE HAMBURGER MENU ==================== */
  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const menuClose = document.getElementById('menu-close');

  function openMobileMenu() {
    if (!mobileMenu || !menuToggle) return;
    mobileMenu.classList.add('is-open');
    mobileMenu.setAttribute('aria-hidden', 'false');
    menuToggle.setAttribute('aria-expanded', 'true');
    document.body.classList.add('menu-open');
  }

  function closeMobileMenu() {
    if (!mobileMenu || !menuToggle) return;
    mobileMenu.classList.remove('is-open');
    mobileMenu.setAttribute('aria-hidden', 'true');
    menuToggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-open');
  }

  function initMobileMenu() {
    if (menuToggle) menuToggle.addEventListener('click', openMobileMenu);
    if (menuClose) menuClose.addEventListener('click', closeMobileMenu);
    if (mobileMenu) {
      const backdrop = mobileMenu.querySelector('.mobile-menu__backdrop');
      if (backdrop) backdrop.addEventListener('click', closeMobileMenu);
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeMobileMenu();
        closeProjectModal();
      }
    });
  }

  /* ==================== SKILLS FILTERING ==================== */
  function initSkillsFilter() {
    const chips = document.querySelectorAll('.filter-chip');
    const cards = document.querySelectorAll('.skill-card');
    if (!chips.length || !cards.length) return;

    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const filter = chip.getAttribute('data-filter');

        chips.forEach((btn) => {
          const active = btn === chip;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-selected', String(active));
        });

        cards.forEach((card) => {
          const cat = card.getAttribute('data-category');
          const show = filter === 'all' || cat === filter;
          card.classList.toggle('is-hidden', !show);
        });

        if (window.ScrollTrigger) {
          window.ScrollTrigger.refresh();
        }
      });
    });
  }

  /* ==================== PROJECT MODALS & CONFIGURABLE LINKS ==================== */
  const modal = document.getElementById('project-modal');
  const modalCategory = document.getElementById('modal-category');
  const modalTitle = document.getElementById('modal-title');
  const modalDesc = document.getElementById('modal-desc');
  const modalDetails = document.getElementById('modal-details');
  const modalNotice = document.getElementById('modal-notice');

  function openProjectModal(projectKey) {
    const project = PORTFOLIO_CONFIG.projects[projectKey];
    if (!project || !modal) return;

    if (project.liveUrl) {
      window.open(project.liveUrl, '_blank', 'noopener,noreferrer');
      return;
    }

    modalCategory.textContent = project.category;
    modalTitle.textContent = project.title;
    modalDesc.textContent = project.description;

    modalDetails.innerHTML = `
      <div>
        <span class="mono project-spec__label">${project.inputsLabel || 'INPUT PARAMETERS'}</span>
        <ul class="spec-pills">${project.inputs.map((item) => `<li>${item}</li>`).join('')}</ul>
      </div>
      <div>
        <span class="mono project-spec__label">FEATURES</span>
        <ul class="feature-list">${project.features.map((item) => `<li>${item}</li>`).join('')}</ul>
      </div>
      <div>
        <span class="mono project-spec__label">TECHNOLOGY</span>
        <div class="tech-tags">${project.stack.map((item) => `<span>${item}</span>`).join('')}</div>
      </div>
    `;

    modalNotice.textContent =
      'Live deployment URL is configurable in js/script.js (PORTFOLIO_CONFIG.projects).';

    modal.hidden = false;
    document.body.classList.add('modal-open');
  }

  function closeProjectModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove('modal-open');
  }

  function initProjects() {
    document.querySelectorAll('.js-project-view').forEach((el) => {
      const key = el.getAttribute('data-project');
      const project = PORTFOLIO_CONFIG.projects[key];
      if (project && project.liveUrl) {
        if (el.tagName === 'A') {
          el.setAttribute('href', project.liveUrl);
          el.setAttribute('target', '_blank');
          el.setAttribute('rel', 'noopener noreferrer');
        } else {
          el.addEventListener('click', () => {
            window.open(project.liveUrl, '_blank', 'noopener,noreferrer');
          });
        }
      } else {
        el.addEventListener('click', (e) => {
          e.preventDefault();
          openProjectModal(key);
        });
      }
    });

    document.querySelectorAll('.js-project-github').forEach((link) => {
      const key = link.getAttribute('data-project');
      const project = PORTFOLIO_CONFIG.projects[key];
      const githubTarget = (project && project.githubUrl) || PORTFOLIO_CONFIG.socials.github;
      if (githubTarget) {
        link.setAttribute('href', githubTarget);
        link.setAttribute('target', '_blank');
        link.setAttribute('rel', 'noopener noreferrer');
      } else {
        link.addEventListener('click', (e) => {
          e.preventDefault();
          showToast(
            `GitHub repository link for "${project.title}" can be configured in js/script.js.`
          );
        });
      }
    });

    document.querySelectorAll('[data-modal-close]').forEach((el) => {
      el.addEventListener('click', closeProjectModal);
    });
  }

  /* ==================== SOCIAL LINKS & RESUME DOWNLOAD ==================== */
  function initSocialsAndResume() {
    document.querySelectorAll('.js-social-link').forEach((link) => {
      const platform = link.getAttribute('data-social');
      const configuredUrl = PORTFOLIO_CONFIG.socials[platform];
      if (configuredUrl) {
        link.setAttribute('href', configuredUrl);
        link.setAttribute('target', '_blank');
        link.setAttribute('rel', 'noopener noreferrer');
      } else {
        link.addEventListener('click', (e) => {
          e.preventDefault();
          const label = platform === 'github' ? 'GitHub' : 'LinkedIn';
          showToast(`${label} profile URL can be configured in js/script.js (PORTFOLIO_CONFIG.socials).`);
        });
      }
    });

    const isExternalResume = /^https?:\/\//i.test(PORTFOLIO_CONFIG.resumePath);
    document.querySelectorAll('.js-resume-download').forEach((btn) => {
      btn.setAttribute('href', PORTFOLIO_CONFIG.resumePath);
      if (isExternalResume) {
        btn.removeAttribute('download');
        btn.setAttribute('target', '_blank');
        btn.setAttribute('rel', 'noopener noreferrer');
        return;
      }

      btn.addEventListener('click', async (e) => {
        if (window.location.protocol === 'file:') return;
        e.preventDefault();
        try {
          const response = await fetch(PORTFOLIO_CONFIG.resumePath, { method: 'HEAD' });
          if (response.ok) {
            const tempLink = document.createElement('a');
            tempLink.href = PORTFOLIO_CONFIG.resumePath;
            tempLink.download = 'Sarath_Kumar_M_Upgraded_Resume.pdf';
            document.body.appendChild(tempLink);
            tempLink.click();
            tempLink.remove();
          } else {
            showToast(
              `Resume PDF not found yet. Place your file at ${PORTFOLIO_CONFIG.resumePath}.`
            );
          }
        } catch (_err) {
          showToast(
            `Resume path is configured as ${PORTFOLIO_CONFIG.resumePath}.`
          );
        }
      });
    });
  }

  /* ==================== CONTACT FORM VALIDATION & SUBMISSION ==================== */
  function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    const nameInput = document.getElementById('contact-name');
    const emailInput = document.getElementById('contact-email');
    const subjectInput = document.getElementById('contact-subject');
    const messageInput = document.getElementById('contact-message');
    const feedback = document.getElementById('form-feedback');
    const submitBtn = document.getElementById('contact-submit');

    const errorEls = {
      name: document.getElementById('error-name'),
      email: document.getElementById('error-email'),
      subject: document.getElementById('error-subject'),
      message: document.getElementById('error-message'),
    };

    function setError(input, key, message) {
      if (input) input.classList.toggle('is-invalid', Boolean(message));
      if (errorEls[key]) errorEls[key].textContent = message;
    }

    function validate() {
      let valid = true;
      const nameVal = nameInput.value.trim();
      const emailVal = emailInput.value.trim();
      const subjectVal = subjectInput.value.trim();
      const messageVal = messageInput.value.trim();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

      if (nameVal.length < 2) {
        setError(nameInput, 'name', 'Please enter your name (at least 2 characters).');
        valid = false;
      } else {
        setError(nameInput, 'name', '');
      }

      if (!emailRegex.test(emailVal)) {
        setError(emailInput, 'email', 'Please enter a valid email address.');
        valid = false;
      } else {
        setError(emailInput, 'email', '');
      }

      if (subjectVal.length < 3) {
        setError(subjectInput, 'subject', 'Please provide a brief subject.');
        valid = false;
      } else {
        setError(subjectInput, 'subject', '');
      }

      if (messageVal.length < 10) {
        setError(messageInput, 'message', 'Please enter a message of at least 10 characters.');
        valid = false;
      } else {
        setError(messageInput, 'message', '');
      }

      return valid;
    }

    [nameInput, emailInput, subjectInput, messageInput].forEach((input) => {
      input.addEventListener('input', () => {
        if (input.classList.contains('is-invalid')) validate();
      });
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!validate()) return;

      const payload = {
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        subject: subjectInput.value.trim(),
        message: messageInput.value.trim(),
      };

      feedback.hidden = false;
      feedback.className = 'form-feedback';

      // If a real form backend endpoint is configured, submit via fetch
      if (PORTFOLIO_CONFIG.contactEndpoint) {
        submitBtn.disabled = true;
        try {
          const res = await fetch(PORTFOLIO_CONFIG.contactEndpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify(payload),
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          feedback.classList.add('form-feedback--success');
          feedback.textContent = 'Thank you! Your message has been sent successfully.';
          form.reset();
        } catch (_err) {
          feedback.classList.add('form-feedback--error');
          feedback.textContent =
            'Unable to deliver via the configured endpoint right now. Please email sarathkumarm478@gmail.com directly.';
        } finally {
          submitBtn.disabled = false;
        }
        return;
      }

      // Honest fallback when no backend credentials are configured:
      // Offer direct mailto launch and one-click email copy without faking delivery.
      const mailtoSubject = encodeURIComponent(`[Portfolio] ${payload.subject}`);
      const mailtoBody = encodeURIComponent(
        `Name: ${payload.name}\nEmail: ${payload.email}\n\n${payload.message}`
      );
      const mailtoHref = `mailto:${PORTFOLIO_CONFIG.contactEmail}?subject=${mailtoSubject}&body=${mailtoBody}`;

      feedback.innerHTML = `
        <p><strong>Form validated.</strong> Direct backend submission requires configuring <code>PORTFOLIO_CONFIG.contactEndpoint</code> in <code>js/script.js</code>. You can send this message directly using your email client:</p>
        <div class="form-feedback__actions">
          <a href="${mailtoHref}" class="btn btn--sm btn--primary">Open Email App</a>
          <button type="button" class="btn btn--sm btn--glass js-copy-email">Copy Email Address</button>
        </div>
      `;

      const copyBtn = feedback.querySelector('.js-copy-email');
      if (copyBtn) {
        copyBtn.addEventListener('click', async () => {
          try {
            await navigator.clipboard.writeText(PORTFOLIO_CONFIG.contactEmail);
            showToast(`Copied ${PORTFOLIO_CONFIG.contactEmail} to clipboard.`);
          } catch (_err) {
            showToast(`Email: ${PORTFOLIO_CONFIG.contactEmail}`);
          }
        });
      }
    });
  }

  function initFooterYear() {
    const yearEl = document.getElementById('copyright-year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  function init() {
    initNavigation();
    initMobileMenu();
    initSkillsFilter();
    initProjects();
    initSocialsAndResume();
    initContactForm();
    initFooterYear();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
