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
      'a, button, .cg-card, .arsenal-card, .ac-pills span, .sc-stack span, .exp-pillar, .exp-stack span, .hp-tab, .hp-step'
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

  /* ─── Watch My Projects Think — Live Hero Pipeline ─── */
  function initHeroPipeline() {
    const stepsContainer = document.getElementById('hpSteps');
    const noteEl = document.getElementById('hpNote');
    const tabs = document.querySelectorAll('.hp-tab');
    const panel = document.querySelector('.hp-panel');

    if (!stepsContainer || !noteEl || !tabs.length) return;

    const flows = {
      lara: {
        note: 'Separate Citizen & Lawyer graphs · retries search up to 3 cycles',
        steps: [
          { name: 'Question', desc: 'Citizen or Lawyer graph selected' },
          { name: 'Query rewrite', desc: 'Rewrites prompt (searches original question)' },
          { name: 'FAISS + Web search', desc: 'Parallel vector retrieval & web lookup' },
          { name: 'Summarize & check', desc: 'Loops up to 3 cycles if research is incomplete' },
          { name: 'Analysis → Answer', desc: 'Final evaluation → Llama 3.1 on Groq' },
        ],
      },
      ashalink: {
        note: 'Keyword-overlap retrieval (not vector RAG) · Web Speech + ElevenLabs',
        steps: [
          { name: 'User message', desc: 'Text or browser Speech-to-Text input' },
          { name: 'Crisis keyword check', desc: 'Screens message for urgent safety keywords' },
          { name: 'Keyword-overlap retrieval', desc: 'Top 5 similar past conversations' },
          { name: 'Gemini 2.5 Flash', desc: 'Generates empathetic contextual reply' },
          { name: 'Reply', desc: 'Rendered in chat & spoken via ElevenLabs' },
        ],
      },
      fashion: {
        note: 'Optimistic version check prevents concurrent updates · simulated checkout',
        steps: [
          { name: 'Rent request', desc: 'User requests item for selected dates' },
          { name: 'Date conflict check', desc: 'Checks date availability before order creation' },
          { name: 'Order create', desc: 'Persisted inside PostgreSQL transaction' },
          { name: 'Status update', desc: 'State machine + version check guards edits' },
        ],
      },
      travel: {
        note: 'TripAdvisor hotels via RapidAPI · weather & flights generated by Gemini',
        steps: [
          { name: 'Trip form', desc: 'Collects origin, destination & travel dates' },
          { name: 'React prompt → Flask', desc: 'Sends structured trip prompt to Flask backend' },
          { name: 'Gemini JSON', desc: 'Extracts day-wise itinerary, weather & flights' },
          { name: 'Itinerary + Hotels', desc: 'Merges TripAdvisor hotels (RapidAPI) + cart' },
        ],
      },
    };

    let currentFlow = 'lara';
    let activeIdx = 0;
    let timer = null;
    let isPaused = false;

    function highlightStep(idx) {
      const stepEls = stepsContainer.querySelectorAll('.hp-step');
      stepEls.forEach((el, i) => {
        el.classList.toggle('active', i === idx);
      });
    }

    function renderFlow(key) {
      const data = flows[key];
      if (!data) return;
      currentFlow = key;
      activeIdx = 0;

      stepsContainer.innerHTML = '';
      data.steps.forEach((step, idx) => {
        const div = document.createElement('div');
        div.className = 'hp-step' + (idx === 0 ? ' active' : '');

        const dot = document.createElement('span');
        dot.className = 'hp-step-dot';

        const body = document.createElement('div');
        body.className = 'hp-step-body';

        const name = document.createElement('div');
        name.className = 'hp-step-name';
        name.textContent = step.name;

        const desc = document.createElement('div');
        desc.className = 'hp-step-desc';
        desc.textContent = step.desc;

        body.appendChild(name);
        body.appendChild(desc);
        div.appendChild(dot);
        div.appendChild(body);

        div.addEventListener('click', () => {
          activeIdx = idx;
          highlightStep(activeIdx);
        });
        div.addEventListener('mouseenter', () => {
          activeIdx = idx;
          highlightStep(activeIdx);
          if (window.matchMedia('(hover: hover)').matches) {
            document.body.classList.add('c-hover');
          }
        });
        div.addEventListener('mouseleave', () => {
          document.body.classList.remove('c-hover');
        });

        stepsContainer.appendChild(div);
      });

      noteEl.textContent = data.note;
    }

    function startCycle() {
      if (timer) clearInterval(timer);
      timer = setInterval(() => {
        if (isPaused) return;
        const count = flows[currentFlow].steps.length;
        activeIdx = (activeIdx + 1) % count;
        highlightStep(activeIdx);
      }, 2000);
    }

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const key = tab.getAttribute('data-flow');
        if (!key || !flows[key]) return;
        tabs.forEach((t) => {
          const isMatch = t === tab;
          t.classList.toggle('active', isMatch);
          t.setAttribute('aria-selected', isMatch ? 'true' : 'false');
        });
        renderFlow(key);
        startCycle();
      });
    });

    if (panel) {
      panel.addEventListener('mouseenter', () => { isPaused = true; });
      panel.addEventListener('mouseleave', () => { isPaused = false; });
    }

    renderFlow('lara');
    startCycle();
  }

  initHeroPipeline();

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
