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

  /* ==================== MAGIC-LINE CURSOR TRAIL CANVAS ==================== */
  function initMagicLineCursor() {
    const canvas = document.getElementById('magic-cursor-canvas');
    if (!canvas || prefersReducedMotion) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const points = [];
    const sparkles = [];
    const maxPoints = 32;
    let pointerActive = false;
    let lastX = width / 2;
    let lastY = height / 2;
    let lastMoveTime = 0;

    function pushPoint(x, y) {
      const dx = x - lastX;
      const dy = y - lastY;
      const speed = Math.hypot(dx, dy);

      points.push({ x, y, life: 1, width: Math.min(5.2, 1.8 + speed * 0.08) });
      if (points.length > maxPoints) {
        points.shift();
      }

      // Emit delicate gold starlight sparkles along the magic line
      if (speed > 2.5) {
        const count = Math.min(3, Math.ceil(speed / 16));
        for (let i = 0; i < count; i++) {
          const angle = Math.random() * Math.PI * 2;
          const vel = Math.random() * 1.4 + 0.35;
          sparkles.push({
            x: x + (Math.random() - 0.5) * 10,
            y: y + (Math.random() - 0.5) * 10,
            vx: Math.cos(angle) * vel,
            vy: Math.sin(angle) * vel - 0.25,
            size: Math.random() * 3.2 + 1.2,
            life: 1,
            decay: Math.random() * 0.025 + 0.018,
            gold: Math.random() > 0.35,
          });
        }
      }

      lastX = x;
      lastY = y;
      lastMoveTime = performance.now();
      pointerActive = true;
    }

    function spawnBurst(x, y) {
      for (let i = 0; i < 16; i++) {
        const angle = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.25;
        const vel = Math.random() * 3.4 + 1.2;
        sparkles.push({
          x,
          y,
          vx: Math.cos(angle) * vel,
          vy: Math.sin(angle) * vel,
          size: Math.random() * 3.6 + 1.4,
          life: 1,
          decay: Math.random() * 0.022 + 0.016,
          gold: i % 2 === 0,
        });
      }
    }

    window.addEventListener('pointermove', (e) => {
      pushPoint(e.clientX, e.clientY);
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
      if (e.touches && e.touches.length) {
        pushPoint(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });

    window.addEventListener('pointerdown', (e) => {
      spawnBurst(e.clientX, e.clientY);
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
      pointerActive = false;
    });

    function drawStar(x, y, r, color, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        const outerX = Math.cos(a) * r;
        const outerY = Math.sin(a) * r;
        const innerA = a + Math.PI / 4;
        const innerX = Math.cos(innerA) * (r * 0.28);
        const innerY = Math.sin(innerA) * (r * 0.28);
        if (i === 0) ctx.moveTo(outerX, outerY);
        else ctx.lineTo(outerX, outerY);
        ctx.lineTo(innerX, innerY);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function render(now) {
      ctx.clearRect(0, 0, width, height);

      // Smoothly age trail points so the ribbon dissolves elegantly when idle
      const idleDecay = now - lastMoveTime > 90 ? 0.065 : 0.036;
      for (let i = points.length - 1; i >= 0; i--) {
        points[i].life -= idleDecay;
        if (points[i].life <= 0) {
          points.splice(i, 1);
        }
      }

      // Draw luminous layered magic-line ribbon (smooth quadratic curves)
      if (points.length > 2) {
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        for (let i = 1; i < points.length - 1; i++) {
          const p0 = points[i - 1];
          const p1 = points[i];
          const p2 = points[i + 1];
          const t = i / points.length;
          const alpha = Math.max(0, p1.life) * t;
          if (alpha <= 0.01) continue;

          const midX1 = (p0.x + p1.x) * 0.5;
          const midY1 = (p0.y + p1.y) * 0.5;
          const midX2 = (p1.x + p2.x) * 0.5;
          const midY2 = (p1.y + p2.y) * 0.5;

          // Outer warm amber-gold glow ribbon
          ctx.beginPath();
          ctx.moveTo(midX1, midY1);
          ctx.quadraticCurveTo(p1.x, p1.y, midX2, midY2);
          ctx.strokeStyle = `rgba(200, 121, 44, ${alpha * 0.52})`;
          ctx.lineWidth = p1.width * t * 2.8;
          ctx.stroke();

          // Inner champagne-white silky core line
          ctx.beginPath();
          ctx.moveTo(midX1, midY1);
          ctx.quadraticCurveTo(p1.x, p1.y, midX2, midY2);
          ctx.strokeStyle = `rgba(255, 244, 214, ${alpha * 0.92})`;
          ctx.lineWidth = Math.max(0.8, p1.width * t * 0.9);
          ctx.stroke();
        }

        // Bright glowing wand tip at cursor head
        const head = points[points.length - 1];
        if (pointerActive && head.life > 0.25) {
          const grad = ctx.createRadialGradient(head.x, head.y, 0, head.x, head.y, 18);
          grad.addColorStop(0, `rgba(255, 248, 224, ${head.life * 0.9})`);
          grad.addColorStop(0.35, `rgba(229, 154, 70, ${head.life * 0.45})`);
          grad.addColorStop(1, 'rgba(200, 121, 44, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(head.x, head.y, 18, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draw sparkling golden motes
      for (let i = sparkles.length - 1; i >= 0; i--) {
        const s = sparkles[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.96;
        s.vy *= 0.96;
        s.life -= s.decay;
        if (s.life <= 0) {
          sparkles.splice(i, 1);
          continue;
        }
        drawStar(
          s.x,
          s.y,
          s.size * (0.65 + s.life * 0.45),
          s.gold ? '#F4D9A0' : '#E59A46',
          s.life * 0.95
        );
      }

      requestAnimationFrame(render);
    }

    requestAnimationFrame(render);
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

    // Royal marquee ribbon — keep CSS ribbonScroll smoothly running continuously,
    // and apply a subtle scroll-scrubbed skew/elevation pulse to the wrapper itself
    const ribbonWrap = document.querySelector('.royal-ribbon');
    if (ribbonWrap) {
      gsap.fromTo(
        ribbonWrap,
        { backgroundPosition: '0% 50%' },
        {
          backgroundPosition: '100% 50%',
          ease: 'none',
          scrollTrigger: {
            trigger: ribbonWrap,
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
    initMagicLineCursor();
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
