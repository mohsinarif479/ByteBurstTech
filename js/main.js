const defaultProjects = [
  {
    title: 'Biometric Voting System',
    bannerTitle: 'Secure biometric voting',
    bannerText: 'Fraud-resistant voting with biometric authentication and a React-based interface.',
    bannerIcon: '01',
    imageUrl: 'images/project-default.svg',
    images: ['images/project-default.svg'],
    description: 'Secure voting application using biometric authentication, C#, .NET, SQL Server, and a React-based frontend for a modern voting experience.',
  },
  {
    title: 'Freelancer Auto Bidder',
    bannerTitle: 'Automated freelance bidding',
    bannerText: 'Smart project matching and automated bids managed through a React dashboard.',
    bannerIcon: '02',
    imageUrl: 'images/project-automation.svg',
    images: ['images/project-automation.svg'],
    description: 'Automated bidding system built with JavaScript, web scraping logic, and a React dashboard for bid management.',
  },
  {
    title: 'Online Ticket Reservation System',
    bannerTitle: 'Real-time ticket booking',
    bannerText: 'MERN reservation platform with live seat management and Stripe payments.',
    bannerIcon: '03',
    imageUrl: 'images/project-crm.svg',
    images: ['images/project-crm.svg'],
    description: 'MERN stack booking system with real-time seat management and Stripe payment integration for secure transactions.',
  },
  {
    title: 'Phishing URL Detection System',
    bannerTitle: 'Machine learning URL security',
    bannerText: 'Python ML pipeline for classifying malicious and safe URLs in real time.',
    bannerIcon: '04',
    imageUrl: 'images/project-default.svg',
    images: ['images/project-default.svg'],
    description: 'Python and machine learning system for feature extraction, model training, and malicious URL classification.',
  },
  {
    title: 'Online E-Commerce Book Store',
    bannerTitle: 'MERN book commerce',
    bannerText: 'Responsive online bookstore with cart, authentication, and order management.',
    bannerIcon: '05',
    imageUrl: 'images/project-ecommerce.svg',
    images: ['images/project-ecommerce.svg'],
    description: 'MERN stack e-commerce bookstore with product browsing, cart functionality, authentication, and order management.',
  },
  {
    title: 'File Management System',
    bannerTitle: 'C++ file operations system',
    bannerText: 'Structured file I/O system supporting create, read, update, and delete flows.',
    bannerIcon: '06',
    imageUrl: 'images/project-default.svg',
    images: ['images/project-default.svg'],
    description: 'C++ file management system using structured programming and file I/O concepts for optimized CRUD operations.',
  },
];

const legacyProjectTitles = ['Custom CRM Solution', 'E-commerce Website', 'Business Automation'];

function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };
    return entities[character];
  });
}

function isLegacyProjectSet(items) {
  return Array.isArray(items)
    && items.length === legacyProjectTitles.length
    && items.every((item) => legacyProjectTitles.includes(item.title));
}

function normalizeProject(item, index = 0) {
  const imageUrl = item.imageUrl || 'images/project-default.svg';
  const images = Array.isArray(item.images) && item.images.length ? item.images : [imageUrl];
  return {
    title: item.title || `Project ${index + 1}`,
    bannerTitle: item.bannerTitle || item.title || `Project ${index + 1}`,
    bannerText: item.bannerText || item.description || '',
    bannerIcon: item.bannerIcon || String(index + 1).padStart(2, '0'),
    imageUrl: images[0] || imageUrl,
    images,
    description: item.description || '',
  };
}

function mediaUrl(url = '') {
  return String(url).includes('.blob.vercel-storage.com/')
    ? `/api/media?url=${encodeURIComponent(url)}`
    : url;
}

async function getPortfolioItems() {
  try {
    const response = await fetch('/api/projects', { cache: 'no-store' });
    if (!response.ok) throw new Error('Projects request failed');
    const data = await response.json();
    if (!Array.isArray(data.projects) || !data.projects.length || isLegacyProjectSet(data.projects)) {
      return defaultProjects;
    }
    return data.projects.map(normalizeProject);
  } catch (error) {
    return defaultProjects;
  }
}

// Projects still using a stock placeholder get artwork that matches what they do.
// Images uploaded from Admin are always shown as they are.
const coverArt = [
  [/vot|biometric/i, 'voting'],
  [/bid|freelanc/i, 'bidder'],
  [/ticket|reserv|booking/i, 'tickets'],
  [/phish|url|security/i, 'phishing'],
  [/shop|store|commerce/i, 'bookstore'],
  [/file/i, 'files'],
];

function displayImage(url, title) {
  if (!/^\/?images\/project-[a-z]+\.svg$/.test(url)) return mediaUrl(url);
  const match = coverArt.find(([pattern]) => pattern.test(title));
  return match ? `images/covers/${match[1]}.svg` : url;
}

const knownTech = ['MERN', 'React', 'Next.js', 'Node.js', 'Express', 'MongoDB', 'JavaScript', 'TypeScript', 'Python', 'Machine learning', 'C#', '.NET', 'SQL Server', 'MySQL', 'PostgreSQL', 'PHP', 'WordPress', 'Stripe', 'C++', 'Java'];

// Tags come from the technologies named in the project's own text.
function projectTech(item) {
  const text = `${item.bannerTitle} ${item.bannerText} ${item.description}`;
  return knownTech.filter((name) => {
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(^|[^\\w.])${escaped}(?![\\w+#])`, 'i').test(text);
  }).slice(0, 4);
}

const techMarkup = (item) => projectTech(item).map((name) => `<li>${escapeHtml(name)}</li>`).join('');

const arrow = (path) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;

function createProjectDialog() {
  const dialog = document.createElement('dialog');
  dialog.className = 'project-dialog';
  dialog.setAttribute('aria-labelledby', 'projectDialogTitle');
  dialog.innerHTML = `
    <div class="dialog-stage">
      <img alt="" />
      <button type="button" class="icon-button dialog-close" aria-label="Close project">${arrow('M6 6l12 12M18 6 6 18')}</button>
      <button type="button" class="icon-button dialog-prev" aria-label="Previous image">${arrow('m15 5-7 7 7 7')}</button>
      <button type="button" class="icon-button dialog-next" aria-label="Next image">${arrow('m9 5 7 7-7 7')}</button>
      <span class="dialog-count" aria-live="polite"></span>
    </div>
    <div class="dialog-copy">
      <h2 id="projectDialogTitle"></h2>
      <p></p>
      <ul class="tech-list"></ul>
      <a class="button button-primary" href="contact.html">Discuss a similar project</a>
    </div>`;
  document.body.append(dialog);

  const find = (selector) => dialog.querySelector(selector);
  let project = null;
  let active = 0;

  function show(index) {
    active = (index + project.images.length) % project.images.length;
    find('img').src = displayImage(project.images[active], project.title);
    find('img').alt = `${project.title}, image ${active + 1} of ${project.images.length}`;
    find('.dialog-count').textContent = `${active + 1} / ${project.images.length}`;
  }

  find('.dialog-close').addEventListener('click', () => dialog.close());
  find('.dialog-prev').addEventListener('click', () => show(active - 1));
  find('.dialog-next').addEventListener('click', () => show(active + 1));
  dialog.addEventListener('click', (event) => event.target === dialog && dialog.close());
  dialog.addEventListener('close', () => { document.documentElement.style.overflow = ''; });
  dialog.addEventListener('keydown', (event) => {
    if (project.images.length < 2) return;
    if (event.key === 'ArrowLeft') show(active - 1);
    if (event.key === 'ArrowRight') show(active + 1);
  });

  return (item) => {
    project = item;
    find('h2').textContent = item.title;
    find('.dialog-copy p').textContent = item.description || item.bannerText;
    find('.tech-list').innerHTML = techMarkup(item);
    ['.dialog-prev', '.dialog-next', '.dialog-count'].forEach((selector) => {
      find(selector).hidden = item.images.length < 2;
    });
    show(0);
    document.documentElement.style.overflow = 'hidden';
    dialog.showModal();
    dialog.scrollTop = 0;
  };
}

async function setupPortfolio() {
  const grid = document.querySelector('[data-projects]');
  if (!grid) return;

  const items = (await getPortfolioItems()).map(normalizeProject);
  const limit = Number(grid.dataset.projects) || items.length;
  grid.innerHTML = items.slice(0, limit).map((item, index) => `
    <article class="work-card spot">
      <div class="work-media">
        <img src="${escapeHtml(displayImage(item.images[0], item.title))}" alt="" loading="lazy" />
      </div>
      <div class="work-copy">
        <h3><button type="button" class="work-open" data-index="${index}" aria-haspopup="dialog">${escapeHtml(item.title)}</button></h3>
        <p>${escapeHtml(item.bannerText || item.description)}</p>
        <ul class="tech-list">${techMarkup(item)}</ul>
      </div>
    </article>`).join('');
  grid.removeAttribute('aria-busy');
  window.revealElements?.(grid.children);

  const openProject = createProjectDialog();
  grid.addEventListener('click', (event) => {
    const button = event.target.closest('.work-open');
    if (button) openProject(items[Number(button.dataset.index)]);
  });
}

setupPortfolio();
