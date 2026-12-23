/**
 * animations.js
 * Handles preloader, floating background particles, custom cursor,
 * magnetic buttons, card tilt/glow, ripple effects, and GSAP + ScrollTrigger choreography.
 */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ==================== AMBIENT PARTICLE FIELD ==================== */
  function initParticleCanvas() {
    const canvas = document.getElementById('particle-canvas');
    if (!canvas || prefersReducedMotion) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;
    const particleCount = width < 768 ? 28 : 54;
    const particles = [];

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener('resize', resize);

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.8 + 0.6,
        color: i % 2 === 0 ? 'rgba(200, 121, 44, 0.45)' : 'rgba(91, 70, 50, 0.35)',
      });
    }

    function render() {
      if (!document.hidden) {
        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;

          if (p.x < 0) p.x = width;
          if (p.x > width) p.x = 0;
          if (p.y < 0) p.y = height;
          if (p.y > height) p.y = 0;

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.fill();

          for (let j = i + 1; j < particles.length; j++) {
            const q = particles[j];
            const dx = p.x - q.x;
            const dy = p.y - q.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 130) {
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(q.x, q.y);
              ctx.strokeStyle = `rgba(200, 121, 44, ${(1 - dist / 130) * 0.14})`;
              ctx.lineWidth = 1;
              ctx.stroke();
            }
          }
        }
      }
      requestAnimationFrame(render);
    }

    render();
  }

  /* ==================== CUSTOM CURSOR & GLOW ==================== */
  function initCursorAndGlow() {
    const glow = document.getElementById('cursor-glow');
    const cursor = document.getElementById('custom-cursor');
    const dot = document.getElementById('cursor-dot');
    const label = document.getElementById('cursor-label');

    if (!isFinePointer || prefersReducedMotion) return;

    document.body.classList.add('has-custom-cursor');

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let cursorX = mouseX;
    let cursorY = mouseY;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      if (glow) {
        glow.style.opacity = '1';
        glow.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
      }
      if (dot) {
        dot.classList.add('is-visible');
        dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
      }
      if (cursor) {
        cursor.classList.add('is-visible');
      }
    });

    document.addEventListener('mouseleave', () => {
      if (cursor) cursor.classList.remove('is-visible');
      if (dot) dot.classList.remove('is-visible');
      if (glow) glow.style.opacity = '0';
    });

    function loop() {
      cursorX += (mouseX - cursorX) * 0.16;
      cursorY += (mouseY - cursorY) * 0.16;
      if (cursor) {
        cursor.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0) translate(-50%, -50%)`;
      }
      requestAnimationFrame(loop);
    }
    loop();

    const interactiveTargets = document.querySelectorAll('a, button, [data-cursor], input, textarea');
    interactiveTargets.forEach((el) => {
      el.addEventListener('mouseenter', () => {
        if (!cursor) return;
        const text = el.getAttribute('data-cursor');
        if (text && label) {
          label.textContent = text;
          cursor.classList.add('is-label');
        } else {
          cursor.classList.add('is-hover');
        }
      });

      el.addEventListener('mouseleave', () => {
        if (!cursor) return;
        cursor.classList.remove('is-hover', 'is-label');
        if (label) label.textContent = '';
      });
    });
  }

  /* ==================== MAGNETIC BUTTONS, TILT & RIPPLES ==================== */
  function initMicroInteractions() {
    // Card Spotlight & Subtle 3D Tilt
    const cards = document.querySelectorAll('.glass-card');
    cards.forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty('--mx', `${x}px`);
        card.style.setProperty('--my', `${y}px`);

        if (card.classList.contains('tilt-card') && isFinePointer && !prefersReducedMotion) {
          const rx = ((y - rect.height / 2) / rect.height) * -5;
          const ry = ((x - rect.width / 2) / rect.width) * 5;
          card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-2px)`;
        }
      });

      card.addEventListener('mouseleave', () => {
        if (card.classList.contains('tilt-card')) {
          card.style.transform = '';
        }
      });
    });

    // Magnetic Buttons
    if (isFinePointer && !prefersReducedMotion) {
      document.querySelectorAll('.magnetic-btn').forEach((btn) => {
        btn.addEventListener('mousemove', (e) => {
          const rect = btn.getBoundingClientRect();
          const dx = (e.clientX - rect.left - rect.width / 2) * 0.24;
          const dy = (e.clientY - rect.top - rect.height / 2) * 0.24;
          btn.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
        });

        btn.addEventListener('mouseleave', () => {
          btn.style.transform = '';
        });
      });
    }

    // Ripple Effect on Buttons
    document.querySelectorAll('.ripple-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const rect = btn.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const ripple = document.createElement('span');
        ripple.className = 'ripple-effect';
        ripple.style.width = `${size}px`;
        ripple.style.height = `${size}px`;
        ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
        ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
        btn.appendChild(ripple);
        setTimeout(() => ripple.remove(), 650);
      });
    });
  }

  /* ==================== GSAP & SCROLLTRIGGER ==================== */
  function initGSAPAnimations() {
    if (prefersReducedMotion || typeof window.gsap === 'undefined') return;

    const gsap = window.gsap;
    if (typeof window.ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(window.ScrollTrigger);
    }

    // Hero Staggered Entrance
    const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    heroTl
      .from('.hero__line', {
        yPercent: 110,
        opacity: 0,
        duration: 0.9,
        stagger: 0.12,
      })
      .from(
        '.hero-anim',
        {
          y: 26,
          opacity: 0,
          duration: 0.75,
          stagger: 0.08,
        },
        '-=0.55'
      );

    // Parallax HUD cards (smoothly reverses on scroll up)
    document.querySelectorAll('[data-parallax]').forEach((el) => {
      const speed = Number(el.getAttribute('data-parallax')) || 15;
      gsap.to(el, {
        y: -speed * 1.4,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.65,
        },
      });
    });

    // Hero arch pedestal subtle depth parallax (reverses on scroll up)
    const heroArch = document.querySelector('.hero-arch');
    if (heroArch) {
      gsap.to(heroArch, {
        y: 38,
        scale: 0.965,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.75,
        },
      });
    }

    // Royal marquee ribbon horizontal scrub (glides left on scroll down, reverses right on scroll up)
    const ribbonTrack = document.querySelector('.royal-ribbon__track');
    if (ribbonTrack) {
      gsap.fromTo(
        ribbonTrack,
        { xPercent: 0 },
        {
          xPercent: -10,
          ease: 'none',
          scrollTrigger: {
            trigger: '.royal-ribbon',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.6,
          },
        }
      );
    }

    // Bidirectional Section Scroll Reveals (play on scroll down, gracefully reverse on scroll out/up)
    gsap.utils.toArray('.reveal-up').forEach((el) => {
      gsap.fromTo(
        el,
        { y: 38, opacity: 0, scale: 0.985 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.72,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            end: 'bottom 8%',
            toggleActions: 'play reverse play reverse',
          },
        }
      );
    });

    // Editorial project visuals depth scrub (smooth reverse when scrolling back up)
    gsap.utils.toArray('.project-card__visual').forEach((visual) => {
      gsap.fromTo(
        visual,
        { y: 24 },
        {
          y: -24,
          ease: 'none',
          scrollTrigger: {
            trigger: visual,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.8,
          },
        }
      );
    });

    // Resume crest subtle breathing expansion (unwinds smoothly in reverse on scroll up)
    const resumeCrest = document.querySelector('.resume-banner__crest');
    if (resumeCrest) {
      gsap.fromTo(
        resumeCrest,
        { scale: 0.92, letterSpacing: '0.16em', opacity: 0.75 },
        {
          scale: 1.04,
          letterSpacing: '0.32em',
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '.resume-banner',
            start: 'top 90%',
            end: 'center center',
            scrub: 0.75,
          },
        }
      );
    }

    // Education Timeline Progress Line (horizontal colonnade on desktop, vertical on mobile)
    const timelineProgress = document.getElementById('timeline-progress');
    if (timelineProgress) {
      const isHorizontal = window.innerWidth >= 920;
      gsap.from(timelineProgress, {
        scaleX: isHorizontal ? 0 : 1,
        scaleY: isHorizontal ? 1 : 0,
        ease: 'none',
        scrollTrigger: {
          trigger: '.timeline',
          start: 'top 80%',
          end: 'bottom 68%',
          scrub: 0.65,
        },
      });
    }
  }

  /* ==================== SCROLL PROGRESS BAR ==================== */
  function initScrollProgress() {
    const progressBar = document.getElementById('scroll-progress');
    if (!progressBar) return;

    function updateProgress() {
      const doc = document.documentElement;
      const scrollTop = window.scrollY || doc.scrollTop;
      const maxScroll = doc.scrollHeight - window.innerHeight;
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, scrollTop / maxScroll)) : 0;
      progressBar.style.width = `${(ratio * 100).toFixed(2)}%`;
    }

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
  }

  /* ==================== PRELOADER SEQUENCE ==================== */
  function runPreloader(onComplete) {
    const preloader = document.getElementById('preloader');
    const bar = document.getElementById('preloader-bar');
    const percent = document.getElementById('preloader-percent');

    if (!preloader) {
      onComplete();
      return;
    }

    if (prefersReducedMotion) {
      preloader.classList.add('is-done');
      document.body.classList.remove('is-loading');
      onComplete();
      return;
    }

    document.body.classList.add('is-loading');
    let progress = 0;
    const timer = setInterval(() => {
      progress += Math.floor(Math.random() * 18) + 12;
      if (progress >= 100) {
        progress = 100;
        clearInterval(timer);
        if (bar) bar.style.width = '100%';
        if (percent) percent.textContent = '100%';

        setTimeout(() => {
          preloader.classList.add('is-done');
          document.body.classList.remove('is-loading');
          onComplete();
          if (window.ScrollTrigger) {
            window.ScrollTrigger.refresh();
          }
        }, 220);
      } else {
        if (bar) bar.style.width = `${progress}%`;
        if (percent) percent.textContent = `${String(progress).padStart(2, '0')}%`;
      }
    }, 55);
  }

  function init() {
    initParticleCanvas();
    initCursorAndGlow();
    initMicroInteractions();
    initScrollProgress();
    runPreloader(initGSAPAnimations);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
