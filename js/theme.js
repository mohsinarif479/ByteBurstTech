// Loaded in <head> without defer so the saved theme applies before first paint.
(() => {
  let saved = '';
  try { saved = localStorage.getItem('byteburst-theme') || ''; } catch (error) { /* storage blocked */ }
  const system = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  document.documentElement.dataset.theme = saved === 'dark' || saved === 'light' ? saved : system;
})();
