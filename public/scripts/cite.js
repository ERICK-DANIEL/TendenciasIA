(() => {
  const root = document.querySelector('[data-cite-article]');
  if (!(root instanceof HTMLElement)) {
    return;
  }

  const tabs = Array.from(root.querySelectorAll('[data-cite-format]'));
  const output = root.querySelector('[data-cite-output]');
  const copyBtn = root.querySelector('[data-cite-copy]');
  const status = root.querySelector('[data-cite-status]');

  if (!(output instanceof HTMLElement) || !(copyBtn instanceof HTMLButtonElement)) {
    return;
  }

  const citations = {
    apa: root.dataset.citeApa || '',
    ieee: root.dataset.citeIeee || '',
  };

  let activeFormat = 'apa';

  function selectFormat(format) {
    if (format !== 'apa' && format !== 'ieee') {
      return;
    }
    activeFormat = format;
    output.textContent = citations[format];
    output.dataset.format = format;

    for (const tab of tabs) {
      if (tab instanceof HTMLButtonElement) {
        const isSelected = tab.dataset.citeFormat === format;
        tab.setAttribute('aria-pressed', String(isSelected));
      }
    }

    if (status instanceof HTMLElement) {
      status.textContent = '';
    }
  }

  for (const tab of tabs) {
    if (tab instanceof HTMLButtonElement) {
      tab.addEventListener('click', () => {
        selectFormat(tab.dataset.citeFormat || 'apa');
      });
    }
  }

  copyBtn.addEventListener('click', async () => {
    const text = citations[activeFormat] || output.textContent || '';
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        if (status instanceof HTMLElement) {
          status.textContent =
            activeFormat === 'ieee'
              ? 'Cita IEEE copiada al portapapeles.'
              : 'Cita APA copiada al portapapeles.';
        }
        return;
      }
      if (status instanceof HTMLElement) {
        status.textContent =
          'Selecciona y copia el texto de la cita manualmente.';
      }
    } catch {
      if (status instanceof HTMLElement) {
        status.textContent =
          'No se pudo copiar automáticamente. Selecciona y copia el texto.';
      }
    }
  });
})();
