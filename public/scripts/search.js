(() => {
  const root = document.querySelector('[data-site-search]');
  const toggleBtn = document.querySelector('[data-search-toggle]');
  const input = root?.querySelector('[data-search-input]');
  const clearBtn = root?.querySelector('[data-search-clear]');
  const panel = root?.querySelector('[data-search-panel]');
  const list = root?.querySelector('[data-search-results]');
  const empty = root?.querySelector('[data-search-empty]');

  if (
    !(root instanceof HTMLElement) ||
    !(input instanceof HTMLInputElement) ||
    !(panel instanceof HTMLElement) ||
    !(list instanceof HTMLElement) ||
    !(empty instanceof HTMLElement)
  ) {
    return;
  }

  let indexPromise = null;
  let cachedItems = null;
  let activeIndex = -1;

  function normalizeText(value) {
    return String(value || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }

  function loadIndex() {
    if (cachedItems) {
      return Promise.resolve(cachedItems);
    }
    if (!indexPromise) {
      indexPromise = fetch('/buscar-index.json')
        .then((res) => (res.ok ? res.json() : []))
        .then((items) => {
          cachedItems = Array.isArray(items)
            ? items.map((item) => ({
                ...item,
                _title: normalizeText(item.title),
                _desc: normalizeText(item.description),
                _cat: normalizeText(item.categoryLabel),
                _tags: normalizeText((item.tags || []).join(' ')),
              }))
            : [];
          return cachedItems;
        })
        .catch(() => []);
    }
    return indexPromise;
  }

  function setMobileSearchOpen(isOpen) {
    root.setAttribute('data-search-open', isOpen ? 'true' : 'false');
    if (toggleBtn instanceof HTMLButtonElement) {
      toggleBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      toggleBtn.setAttribute(
        'aria-label',
        isOpen ? 'Cerrar buscador' : 'Abrir buscador',
      );
    }
  }

  function isMobileSearchOpen() {
    return root.getAttribute('data-search-open') === 'true';
  }

  function closePanel() {
    panel.hidden = true;
    list.hidden = true;
    empty.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
    activeIndex = -1;
  }

  function openPanel(hasResults) {
    panel.hidden = false;
    list.hidden = !hasResults;
    empty.hidden = hasResults;
    input.setAttribute('aria-expanded', hasResults ? 'true' : 'false');
  }

  function updateClearButton() {
    if (clearBtn instanceof HTMLButtonElement) {
      clearBtn.hidden = input.value.length === 0;
    }
  }

  function updateActiveOption(links) {
    let activeId = '';
    links.forEach((link, idx) => {
      if (idx === activeIndex) {
        link.setAttribute('aria-selected', 'true');
        link.scrollIntoView({ block: 'nearest' });
        activeId = link.id;
      } else {
        link.setAttribute('aria-selected', 'false');
      }
    });
    if (activeId) {
      input.setAttribute('aria-activedescendant', activeId);
    } else {
      input.removeAttribute('aria-activedescendant');
    }
  }

  function renderResults(query, items) {
    list.textContent = '';
    empty.textContent = '';
    input.removeAttribute('aria-activedescendant');
    activeIndex = -1;

    const terms = normalizeText(query).split(/\s+/).filter(Boolean);
    if (terms.length === 0) {
      closePanel();
      return;
    }

    const scored = [];
    for (const item of items) {
      let score = 0;
      let matchesAll = true;
      for (const term of terms) {
        let termScore = 0;
        if (item._title.includes(term)) termScore += 6;
        if (item._tags.includes(term)) termScore += 4;
        if (item._cat.includes(term)) termScore += 3;
        if (item._desc.includes(term)) termScore += 2;
        if (termScore === 0) {
          matchesAll = false;
          break;
        }
        score += termScore;
      }
      if (matchesAll) {
        scored.push({ item, score });
      }
    }

    scored.sort((a, b) => b.score - a.score);
    const top = scored.slice(0, 6);

    if (top.length === 0) {
      empty.textContent = `Sin resultados para «${query.trim()}».`;
      openPanel(false);
      return;
    }

    top.forEach(({ item }, idx) => {
      const li = document.createElement('li');
      li.setAttribute('role', 'none');

      const link = document.createElement('a');
      link.id = `search-option-${idx}`;
      link.className = 'search-item';
      link.href = item.url;
      link.setAttribute('role', 'option');
      link.setAttribute('aria-selected', 'false');

      const meta = document.createElement('span');
      meta.className = 'search-item__meta';
      meta.textContent = `${item.categoryLabel} · ${item.dateLabel}`;

      const title = document.createElement('span');
      title.className = 'search-item__title';
      title.textContent = item.title;

      link.appendChild(meta);
      link.appendChild(title);
      li.appendChild(link);
      list.appendChild(li);
    });

    openPanel(true);
  }

  input.addEventListener('focus', () => {
    loadIndex().then((items) => {
      if (input.value.trim().length > 0) {
        renderResults(input.value, items);
      }
    });
  });

  input.addEventListener('input', () => {
    updateClearButton();
    const query = input.value;
    if (query.trim().length === 0) {
      closePanel();
      return;
    }
    loadIndex().then((items) => renderResults(query, items));
  });

  input.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closePanel();
      if (isMobileSearchOpen()) {
        setMobileSearchOpen(false);
        if (toggleBtn instanceof HTMLButtonElement) {
          toggleBtn.focus();
          return;
        }
      }
      input.blur();
      return;
    }

    const links = Array.from(list.querySelectorAll('a.search-item'));
    if (panel.hidden || list.hidden || links.length === 0) {
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      activeIndex = (activeIndex + 1) % links.length;
      updateActiveOption(links);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      activeIndex = activeIndex <= 0 ? links.length - 1 : activeIndex - 1;
      updateActiveOption(links);
    } else if (event.key === 'Enter' && activeIndex >= 0) {
      event.preventDefault();
      links[activeIndex].click();
    }
  });

  if (clearBtn instanceof HTMLButtonElement) {
    clearBtn.addEventListener('click', () => {
      input.value = '';
      updateClearButton();
      closePanel();
      input.focus();
    });
  }

  if (toggleBtn instanceof HTMLButtonElement) {
    toggleBtn.addEventListener('click', () => {
      const nextOpen = !isMobileSearchOpen();
      setMobileSearchOpen(nextOpen);
      if (nextOpen) {
        loadIndex();
        input.focus();
      } else {
        closePanel();
      }
    });
  }

  document.addEventListener('click', (event) => {
    const clickedInsideToggle =
      toggleBtn instanceof HTMLElement &&
      event.target instanceof Node &&
      toggleBtn.contains(event.target);

    if (
      !(event.target instanceof Node) ||
      (!root.contains(event.target) && !clickedInsideToggle)
    ) {
      closePanel();
      if (isMobileSearchOpen() && input.value.trim().length === 0) {
        setMobileSearchOpen(false);
      }
    }
  });

  document.addEventListener('keydown', (event) => {
    if (
      event.key === '/' &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey &&
      document.activeElement &&
      !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName) &&
      !(document.activeElement instanceof HTMLElement && document.activeElement.isContentEditable)
    ) {
      event.preventDefault();
      setMobileSearchOpen(true);
      input.focus();
    }
  });

  updateClearButton();

  const initialQuery = new URLSearchParams(window.location.search).get('q');
  if (initialQuery && initialQuery.trim().length > 0) {
    input.value = initialQuery.trim();
    setMobileSearchOpen(true);
    updateClearButton();
    loadIndex().then((items) => renderResults(input.value, items));
  }
})();
