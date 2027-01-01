// Shared behaviour: theme toggle, mobile menu, scroll reveal, counters, card spotlight.
(() => {
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const themeButton = document.querySelector('.theme-button');
  const labelTheme = () => themeButton?.setAttribute(
    'aria-label',
    root.dataset.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode',
  );
  labelTheme();
  themeButton?.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    labelTheme();
    try { localStorage.setItem('byteburst-theme', root.dataset.theme); } catch (error) { /* storage blocked */ }
  });

  const menuButton = document.querySelector('.menu-button');
  const menu = document.querySelector('.main-nav');
  const setMenu = (open) => {
    menu.classList.toggle('open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  if (menuButton && menu) {
    menuButton.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
    menu.addEventListener('click', (event) => event.target.closest('a') && setMenu(false));
    document.addEventListener('pointerdown', (event) => {
      if (!event.target.closest('.site-header')) setMenu(false);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menu.classList.contains('open')) {
        setMenu(false);
        menuButton.focus();
      }
    });
  }

  // Content is visible by default; only elements below the fold get hidden and revealed.
  const pending = new Set();
  const show = (element) => {
    pending.delete(element);
    revealer.unobserve(element);
    element.classList.add('in');
    setTimeout(() => element.classList.remove('reveal', 'in'), 1200);
  };
  const revealer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => entry.isIntersecting && show(entry.target));
  }, { threshold: 0.08 });
  // A fast scroll or an anchor jump can skip elements, so also catch anything already passed.
  addEventListener('scroll', () => pending.forEach((element) => {
    if (element.getBoundingClientRect().top < innerHeight * 0.85) show(element);
  }), { passive: true });
  window.revealElements = (elements) => {
    if (calm) return;
    [...elements].forEach((element, index) => {
      if (element.getBoundingClientRect().top < innerHeight) return;
      element.style.setProperty('--delay', `${(index % 3) * 0.08}s`);
      element.classList.add('reveal');
      pending.add(element);
      revealer.observe(element);
    });
  };
  window.revealElements(document.querySelectorAll(
    '.section-head, .service-row, .step, .stat, .portrait, .faq, .contact-form, .timeline > li, .cta-band',
  ));

  if (!calm) {
    const counter = new IntersectionObserver((entries) => entries.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      counter.unobserve(target);
      const [, digits, suffix] = target.textContent.match(/^(\d+)(.*)$/);
      const start = performance.now();
      requestAnimationFrame(function tick(now) {
        const progress = Math.min((now - start) / 1100, 1);
        target.textContent = Math.round(digits * (1 - (1 - progress) ** 3)) + suffix;
        if (progress < 1) requestAnimationFrame(tick);
      });
    }), { threshold: 0.5 });
    document.querySelectorAll('[data-count]').forEach((element) => counter.observe(element));
  }

  const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  document.addEventListener('pointermove', (event) => {
    const card = event.target.closest?.('.spot');
    if (!card) return;
    const box = card.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    card.style.setProperty('--mx', `${x}px`);
    card.style.setProperty('--my', `${y}px`);
    if (calm || !mouse) return;
    card.style.setProperty('--rx', `${(0.5 - y / box.height) * 5}deg`);
    card.style.setProperty('--ry', `${(x / box.width - 0.5) * 5}deg`);
  }, { passive: true });

  // Main buttons lean towards the cursor.
  if (!calm && mouse) {
    document.querySelectorAll('main .button').forEach((button) => {
      button.addEventListener('pointermove', (event) => {
        const box = button.getBoundingClientRect();
        button.style.translate = `${(event.clientX - box.left - box.width / 2) * 0.16}px ${(event.clientY - box.top - box.height / 2) * 0.26}px`;
      });
      button.addEventListener('pointerleave', () => { button.style.translate = ''; });
    });
  }

  // The technology strip speeds up while the page is being scrolled.
  const strip = document.querySelector('.stack-track')?.getAnimations()[0];
  if (strip) {
    let lastY = scrollY;
    let rate = 1;
    let settling = 0;
    const settle = () => {
      rate += (1 - rate) * 0.06;
      strip.playbackRate = rate;
      settling = Math.abs(rate - 1) > 0.02 ? requestAnimationFrame(settle) : 0;
    };
    addEventListener('scroll', () => {
      rate = Math.min(7, rate + Math.abs(scrollY - lastY) * 0.03);
      lastY = scrollY;
      if (!settling) settling = requestAnimationFrame(settle);
    }, { passive: true });
  }
})();
