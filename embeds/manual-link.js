const PROJECT_PATH = '/proyecto/dinerolimpio/la-ruta-de-la-plata';
const MANUAL_URL = new URL('https://fichas.panama.datos.party/manual/');
const LINK_ID = 'panama-manual-link';
const DIALOG_ID = 'panama-manual-dialog';

const styles = `
  #panama-manual-link {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 1rem 1.5rem;
    max-width: 58rem;
    margin: 0 auto 1.5rem;
    padding: clamp(1rem, 3vw, 1.5rem);
    background: #f2f7fa;
    border-left: 4px solid #286b91;
    border-radius: 6px;
  }
  #panama-manual-link .panama-manual-summary { flex: 1 1 25rem; }
  #panama-manual-link h3 { margin: 0 0 .4rem; font-size: 1.2rem; font-weight: 700; }
  #panama-manual-link p { margin: 0; }
  #panama-manual-link button {
    min-height: 44px;
    max-width: 100%;
    color: #fff;
    background: #286b91;
    border-color: #286b91;
    font-weight: 600;
  }
  #panama-manual-link button:hover { background: #215675; border-color: #215675; }
  #panama-manual-link button:focus-visible { outline: 2px solid #215675; outline-offset: 3px; }
  #panama-manual-dialog {
    width: min(94vw, 1160px);
    height: 92vh;
    height: 92dvh;
    max-width: none;
    max-height: none;
    padding: 0;
    overflow: hidden;
    background: #fff;
    color: #212529;
    border: 0;
    border-radius: 8px;
  }
  #panama-manual-dialog[open] {
    display: grid;
    grid-template-rows: auto minmax(0, 1fr);
  }
  #panama-manual-dialog::backdrop { background: rgba(0, 0, 0, .55); }
  #panama-manual-dialog .panama-manual-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 8px 16px;
    border-bottom: 1px solid #e2e5e9;
  }
  #panama-manual-dialog .panama-manual-close { min-height: 44px; flex-shrink: 0; }
  #panama-manual-dialog iframe { display: block; width: 100%; height: 100%; border: 0; }
  html.panama-manual-open { overflow: hidden; }
  @media (max-width: 600px) {
    #panama-manual-dialog { width: 100%; height: 100%; margin: 0; border-radius: 0; }
    #panama-manual-dialog .panama-manual-header { padding-inline: 12px; }
  }
`;

function createManualDialog(doc, trigger) {
  const dialog = doc.createElement('dialog');
  dialog.id = DIALOG_ID;
  dialog.setAttribute('aria-labelledby', 'panama-manual-title');
  dialog.innerHTML = `
    <div class="panama-manual-header">
      <strong id="panama-manual-title">Guía de usuario</strong>
      <button class="btn btn-outline-secondary panama-manual-close" type="button" autofocus>Cerrar guía</button>
    </div>
    <iframe title="Guía de usuario de La Ruta de la Plata"></iframe>
  `;
  doc.body.append(dialog);

  const frame = dialog.querySelector('iframe');
  dialog.querySelector('.panama-manual-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    doc.documentElement.classList.remove('panama-manual-open');
    trigger.focus({ preventScroll: true });
  });
  doc.defaultView.addEventListener('message', (event) => {
    if (
      !dialog.open ||
      event.origin !== MANUAL_URL.origin ||
      event.source !== frame.contentWindow ||
      event.data?.type !== 'panama-manual-close'
    ) {
      return;
    }
    dialog.close();
    if (typeof event.data.hash === 'string' && event.data.hash.startsWith('#')) {
      doc.location.hash = event.data.hash;
    }
  });
  return dialog;
}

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

  const summary = doc.createElement('div');
  summary.className = 'panama-manual-summary';
  const title = doc.createElement('h3');
  title.textContent = 'Guía de usuario';
  const description = doc.createElement('p');
  description.textContent = 'Explora el financiamiento electoral con los gráficos y sus filtros. Aprende a descargar los datos y reutilizarlos en tus propios análisis.';
  summary.append(title, description);

  const trigger = doc.createElement('button');
  trigger.type = 'button';
  trigger.className = 'btn';
  trigger.textContent = 'Cómo utilizar esta página';
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.setAttribute('aria-controls', DIALOG_ID);

  let dialog;
  trigger.addEventListener('click', () => {
    if (!dialog) {
      dialog = createManualDialog(doc, trigger);
      const url = new URL(MANUAL_URL);
      url.searchParams.set('parent', doc.location.origin);
      dialog.querySelector('iframe').src = url.href;
    }
    dialog.showModal();
    doc.documentElement.classList.add('panama-manual-open');
  });

  const style = doc.createElement('style');
  style.textContent = styles;
  doc.head.append(style);

  wrapper.append(summary, trigger);
  heading.before(wrapper);
}
