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
