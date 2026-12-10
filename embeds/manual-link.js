const PROJECT_PATH = '/proyecto/dinerolimpio/la-ruta-de-la-plata';
const MANUAL_URL = new URL('https://fichas.panama.datos.party/manual/');
const LINK_ID = 'panama-manual-link';
const DIALOG_ID = 'panama-manual-dialog';

const styles = `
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
  const style = doc.createElement('style');
  style.textContent = styles;
  doc.head.append(style);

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
  wrapper.className = 'text-center mb-4';

  const trigger = doc.createElement('button');
  trigger.type = 'button';
  trigger.className = 'btn btn-outline-secondary';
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

  wrapper.append(trigger);
  heading.before(wrapper);
}
