const PROJECT_PATH = '/proyecto/dinerolimpio/la-ruta-de-la-plata';
const MANUAL_URL = 'https://fichas.panama.datos.party/manual/';
const LINK_ID = 'panama-manual-link';

export function mountManualLink(doc) {
  const { hostname, pathname } = doc.location;
  if (
    !['www.libertadciudadana.org', 'libertadciudadana.org'].includes(hostname) ||
    pathname.replace(/\/$/, '') !== PROJECT_PATH ||
    doc.getElementById(LINK_ID)
  ) {
    return;
  }

  const accordion = doc.getElementById('accordionFAQ');
  const section = accordion?.closest('section');
  const heading = Array.from(section?.querySelectorAll('h3') ?? []).find(
    (element) => element.textContent.trim().toLowerCase() === 'preguntas frecuentes',
  );
  if (!heading) return;

  const wrapper = doc.createElement('div');
  wrapper.id = LINK_ID;
  wrapper.className = 'text-center mb-4';

  const link = doc.createElement('a');
  link.className = 'btn btn-outline-secondary';
  link.href = MANUAL_URL;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.textContent = 'Cómo utilizar esta página';
  link.setAttribute('aria-label', 'Cómo utilizar esta página (se abre en una pestaña nueva)');

  wrapper.append(link);
  heading.before(wrapper);
}
