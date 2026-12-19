(() => {
  const button = document.querySelector('[data-share-button]');
  const status = document.querySelector('[data-share-status]');
  if (!(button instanceof HTMLButtonElement) || !(status instanceof HTMLElement)) {
    return;
  }

  const shareUrl = button.dataset.shareUrl || window.location.href;
  const shareTitle = button.dataset.shareTitle || document.title;

  button.addEventListener('click', async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(shareUrl);
        status.textContent = 'Enlace copiado al portapapeles.';
        return;
      }
      if (typeof navigator.share === 'function') {
        await navigator.share({ title: shareTitle, url: shareUrl });
        status.textContent = 'Enlace compartido.';
        return;
      }
      status.textContent =
        'Copia la dirección directamente desde la barra del navegador.';
    } catch {
      status.textContent =
        'No se pudo copiar automáticamente. Copia la URL desde la barra del navegador.';
    }
  });
})();
