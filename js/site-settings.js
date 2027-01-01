const defaultSiteSettings = {
  companyName: 'ByteBurst Tech',
  logoText: 'B',
  logoUrl: '',
};

// Brand details saved in Admin before the ByteBurst rebrand are ignored.
// Anything saved from Admin after this date is used as normal.
const REBRANDED_AT = Date.parse('2027-01-01T00:00:00Z');

function currentBrand(settings) {
  return settings && Date.parse(settings.updatedAt) >= REBRANDED_AT ? settings : defaultSiteSettings;
}

function applySiteSettings(settings = defaultSiteSettings) {
  const companyName = settings.companyName || defaultSiteSettings.companyName;
  const logoText = settings.logoText || companyName.charAt(0) || defaultSiteSettings.logoText;

  document.querySelectorAll('[data-brand-name]').forEach((element) => {
    element.textContent = companyName;
  });

  document.querySelectorAll('[data-brand-footer]').forEach((element) => {
    element.textContent = element.dataset.brandFooter.replace('{company}', companyName).replace('{year}', new Date().getFullYear());
  });

  // The ByteBurst mark is already in the page; only replace it with a custom logo or letters.
  if (!settings.logoUrl && logoText === defaultSiteSettings.logoText) return;

  document.querySelectorAll('[data-brand-mark]').forEach((element) => {
    element.innerHTML = '';
    if (settings.logoUrl) {
      const image = document.createElement('img');
      image.src = '/api/logo';
      image.alt = '';
      image.loading = 'lazy';
      element.append(image);
      element.classList.add('brand-mark-image');
    } else {
      element.textContent = logoText;
      element.classList.remove('brand-mark-image');
    }
  });
}

async function loadSiteSettings() {
  try {
    const response = await fetch('/api/settings', { cache: 'no-store' });
    const data = await response.json();
    if (response.ok) applySiteSettings(currentBrand(data.settings));
  } catch (error) {
    applySiteSettings(defaultSiteSettings);
  }
}

loadSiteSettings();
