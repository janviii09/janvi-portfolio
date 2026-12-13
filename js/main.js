/* ═══════════════════════════════════════════
   JANVI GUPTA — PORTFOLIO SCRIPTS
   GSAP animations, custom cursor, nav, reveal
═══════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {

  /* ─── GSAP Registration ─── */
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
  }

  /* ─── Custom Cursor ─── */
  const cursor = document.getElementById('cursor');
  const dot = cursor?.querySelector('.c-dot');
  const ring = cursor?.querySelector('.c-ring');

  if (cursor && dot && ring && window.matchMedia('(hover: hover)').matches) {
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;
    let isMoving = false;

    // Track mouse position
    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!isMoving) {
        isMoving = true;
        cursor.style.opacity = '1';
      }
      gsap.set(dot, { x: mouseX, y: mouseY });
    });

    // Smooth follower for cursor ring
    function animateCursor() {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      gsap.set(ring, { x: ringX, y: ringY });
      requestAnimationFrame(animateCursor);
    }
    animateCursor();

    // Hover interactions
    const interactiveElements = document.querySelectorAll(
      'a, button, .cg-card, .arsenal-card, .ac-pills span, .sc-stack span, .exp-pillar, .exp-stack span'
    );

    interactiveElements.forEach((el) => {
      el.addEventListener('mouseenter', () => document.body.classList.add('c-hover'));
      el.addEventListener('mouseleave', () => document.body.classList.remove('c-hover'));
    });

    document.querySelectorAll('.sc-stage, .about-photo-frame').forEach((el) => {
      el.addEventListener('mouseenter', () => document.body.classList.add('c-view'));
      el.addEventListener('mouseleave', () => document.body.classList.remove('c-view'));
    });
  }

  /* ─── Loader ─── */
  const loader = document.getElementById('loader');
  const loaderFill = loader?.querySelector('.loader-fill');
  const lj = loader?.querySelector('.l-j');
  const lg = loader?.querySelector('.l-g');

  if (loader) {
    if (loaderFill) {
      setTimeout(() => { loaderFill.style.width = '100%'; }, 50);
    }
    if (lj && lg && typeof gsap !== 'undefined') {
      gsap.to([lj, lg], {
        y: 0,
        opacity: 1,
        duration: 0.6,
        stagger: 0.15,
        ease: 'power3.out'
      });
    }

    const dismissLoader = () => {
      loader.classList.add('done');
      initRevealAnimations();
    };

    window.addEventListener('load', () => setTimeout(dismissLoader, 600));
    setTimeout(dismissLoader, 1400); // Safety timeout
  } else {
    initRevealAnimations();
  }

  /* ─── Navigation Scroll & Active States ─── */
  const nav = document.getElementById('nav');
  const navLinks = document.querySelectorAll('.nav-links .nl');
  const sections = document.querySelectorAll('section[id]');

  window.addEventListener('scroll', () => {
    const scrollPos = window.scrollY;
    if (nav) {
      nav.classList.toggle('scrolled', scrollPos > 50);
    }

    // Update active nav link
    let currentId = '';
    sections.forEach((sec) => {
      const top = sec.offsetTop - 120;
      const height = sec.offsetHeight;
      if (scrollPos >= top && scrollPos < top + height) {
        currentId = sec.getAttribute('id');
      }
    });

    navLinks.forEach((link) => {
      const href = link.getAttribute('href');
      link.classList.toggle('active', href === `#${currentId}`);
    });
  }, { passive: true });

  /* ─── Mobile Navigation Toggle ─── */
  const burger = document.querySelector('.nav-burger');
  const drawer = document.querySelector('.nav-drawer');
  const drawerLinks = document.querySelectorAll('.nd-link, .nd-resume');

  if (burger && drawer) {
    const toggleMenu = () => {
      const isOpen = drawer.classList.toggle('open');
      burger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      document.body.style.overflow = isOpen ? 'hidden' : '';
    };

    burger.addEventListener('click', toggleMenu);

    drawerLinks.forEach((link) => {
      link.addEventListener('click', () => {
        drawer.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
  }

  /* ─── Reveal Animations ─── */
  function initRevealAnimations() {
    const revealElements = document.querySelectorAll('[data-reveal]');

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target);
          }
        });
      }, {
        threshold: 0.1,
        rootMargin: '0px 0px -40px 0px'
      });

      revealElements.forEach((el) => observer.observe(el));
    } else {
      // Fallback
      revealElements.forEach((el) => el.classList.add('revealed'));
    }

    initSnakePathAnimation();
  }

  /* ─── Animated Snake Path (two26.studio signature) ─── */
  function initSnakePathAnimation() {
    const activePath = document.getElementById('flowPathActive');
    const flowSection = document.getElementById('flow');

    if (!activePath || !flowSection) return;

    try {
      const pathLength = activePath.getTotalLength();
      activePath.style.strokeDasharray = `${pathLength} ${pathLength}`;
      activePath.style.strokeDashoffset = `${pathLength}`;

      const updatePathProgress = () => {
        const rect = flowSection.getBoundingClientRect();
        const windowHeight = window.innerHeight;

        // Calculate progress from when flow section enters to when it leaves
        const start = windowHeight;
        const end = -rect.height;
        const current = rect.top;

        let progress = (start - current) / (start - end);
        progress = Math.max(0, Math.min(1, progress));

        const drawLength = pathLength * (1 - progress);
        activePath.style.strokeDashoffset = `${drawLength}`;
      };

      window.addEventListener('scroll', updatePathProgress, { passive: true });
      updatePathProgress();
    } catch (e) {
      console.warn('SVG path measurement fallback:', e);
    }
  }

  /* ─── Interactive 3D Stage Subtle Tilt (Desktop Only) ─── */
  if (window.matchMedia('(hover: hover)').matches) {
    const tiltCards = document.querySelectorAll('.sc-stage');
    tiltCards.forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        if (window.innerWidth <= 960) return;
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;

        if (typeof gsap !== 'undefined') {
          gsap.to(card, {
            rotationY: x * 5,
            rotationX: -y * 3,
            duration: 0.4,
            ease: 'power1.out',
            transformPerspective: 1200
          });
        }
      });

      card.addEventListener('mouseleave', () => {
        if (window.innerWidth <= 960) return;
        if (typeof gsap !== 'undefined') {
          gsap.to(card, {
            rotationY: 0,
            rotationX: 0,
            duration: 0.6,
            ease: 'power2.out'
          });
        }
      });
    });
  }

  /* ─── Smooth Navigation Scroll ─── */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        const headerOffset = 70;
        const targetPos = target.getBoundingClientRect().top + window.pageYOffset - headerOffset;
        window.scrollTo({
          top: targetPos,
          behavior: 'smooth'
        });
      }
    });
  });

});
