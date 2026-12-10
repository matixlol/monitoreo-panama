const overlay = document.querySelector('.enlargement');
const expanded = overlay.querySelector('img');
for (const button of document.querySelectorAll('.figure-button')) {
  button.addEventListener('click', () => {
    const image = button.querySelector('img');
    expanded.src = image.src;
    expanded.alt = image.alt;
    overlay.showModal();
  });
}
for (const control of document.querySelectorAll('.demo-button')) {
  const image = control.closest('figure').querySelector('img');
  const still = image.src;
  const animation = new URL(control.dataset.src, document.baseURI).href;
  control.hidden = false;
  control.addEventListener('click', () => {
    const playing = image.src === animation;
    image.src = playing ? still : animation;
    control.textContent = playing ? 'Ver demostración' : 'Detener demostración';
    control.setAttribute('aria-label', control.textContent + '. ' + image.alt);
  });
}
overlay.addEventListener('close', () => expanded.removeAttribute('src'));
const indexLinks = Array.from(document.querySelectorAll('.toc a'));
function highlightSection() {
  for (const link of indexLinks) {
    if (link.hash === window.location.hash) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('hashchange', highlightSection);
highlightSection();

const parentOrigin = new URLSearchParams(window.location.search).get('parent');
const projectOrigins = ['https://www.libertadciudadana.org', 'https://libertadciudadana.org'];

if (window.parent !== window && projectOrigins.includes(parentOrigin)) {
  const projectPath = '/proyecto/dinerolimpio/la-ruta-de-la-plata';

  function closeGuide(hash = '') {
    window.parent.postMessage({ type: 'panama-manual-close', hash }, parentOrigin);
  }

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !overlay.open) closeGuide();
  });

  for (const link of document.querySelectorAll('a[href^="https:"]')) {
    const url = new URL(link.href);
    if (projectOrigins.includes(url.origin) && url.pathname.replace(/\/$/, '') === projectPath) {
      link.addEventListener('click', (event) => {
        if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
          return;
        }
        event.preventDefault();
        closeGuide(url.hash);
      });
    } else {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }
  }
}
