(() => {
  const root = document.querySelector('[data-site-search]');
  const input = root?.querySelector('[data-search-input]');
  const clearBtn = root?.querySelector('[data-search-clear]');
  const panel = root?.querySelector('[data-search-results]');

  if (
    !(root instanceof HTMLElement) ||
    !(input instanceof HTMLInputElement) ||
    !(panel instanceof HTMLElement)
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

  function closePanel() {
    panel.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    activeIndex = -1;
  }

  function openPanel() {
    panel.hidden = false;
    input.setAttribute('aria-expanded', 'true');
  }

  function updateClearButton() {
    if (clearBtn instanceof HTMLButtonElement) {
      clearBtn.hidden = input.value.length === 0;
    }
  }

  function updateActiveOption(links) {
    links.forEach((link, idx) => {
      if (idx === activeIndex) {
        link.setAttribute('aria-selected', 'true');
        link.scrollIntoView({ block: 'nearest' });
      } else {
        link.removeAttribute('aria-selected');
      }
    });
  }

  function renderResults(query, items) {
    panel.textContent = '';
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
      const empty = document.createElement('p');
      empty.className = 'search-empty';
      empty.textContent = `Sin resultados para «${query.trim()}».`;
      panel.appendChild(empty);
      openPanel();
      return;
    }

    const list = document.createElement('ul');
    list.className = 'search-list';
    list.setAttribute('role', 'listbox');

    for (const { item } of top) {
      const li = document.createElement('li');
      const link = document.createElement('a');
      link.className = 'search-item';
      link.href = item.url;
      link.setAttribute('role', 'option');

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
    }

    panel.appendChild(list);
    openPanel();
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
      input.blur();
      return;
    }

    const links = Array.from(panel.querySelectorAll('a.search-item'));
    if (panel.hidden || links.length === 0) {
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

  document.addEventListener('click', (event) => {
    if (!(event.target instanceof Node) || !root.contains(event.target)) {
      closePanel();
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
      input.focus();
    }
  });

  updateClearButton();

  const initialQuery = new URLSearchParams(window.location.search).get('q');
  if (initialQuery && initialQuery.trim().length > 0) {
    input.value = initialQuery.trim();
    updateClearButton();
    loadIndex().then((items) => renderResults(input.value, items));
  }
})();
