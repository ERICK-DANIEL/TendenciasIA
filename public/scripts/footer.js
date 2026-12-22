(() => {
  const mobileQuery = window.matchMedia('(max-width: 768px)');
  const groups = Array.from(
    document.querySelectorAll('details[data-footer-accordion]'),
  );
  if (groups.length === 0) {
    return;
  }

  for (const details of groups) {
    const summary = details.querySelector('summary');
    if (!summary) {
      continue;
    }

    // Prevent collapsing static desktop columns via keyboard or click
    summary.addEventListener('click', (event) => {
      if (!mobileQuery.matches) {
        event.preventDefault();
      }
    });
  }

  function syncAccordions(isMobile) {
    for (const details of groups) {
      const summary = details.querySelector('summary');
      if (isMobile) {
        details.removeAttribute('open');
        summary?.removeAttribute('tabindex');
        summary?.removeAttribute('aria-disabled');
      } else {
        details.setAttribute('open', '');
        summary?.setAttribute('tabindex', '-1');
        summary?.setAttribute('aria-disabled', 'true');
      }
    }
  }

  syncAccordions(mobileQuery.matches);

  if (typeof mobileQuery.addEventListener === 'function') {
    mobileQuery.addEventListener('change', (event) => {
      syncAccordions(event.matches);
    });
  }
})();
