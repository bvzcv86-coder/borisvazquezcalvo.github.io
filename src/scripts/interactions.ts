function plainClick(event: MouseEvent) {
  return event.button === 0 && !event.defaultPrevented && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

class ResearchExplorer extends HTMLElement {
  private listeners?: AbortController;

  connectedCallback() {
    const links = Array.from(this.querySelectorAll<HTMLAnchorElement>('[data-explore-topic]'));
    const panels = Array.from(this.querySelectorAll<HTMLElement>('[data-explore-panel]'));
    const status = this.querySelector<HTMLElement>('[data-explore-status]');
    if (!links.length || !panels.length || !status) return;
    this.listeners = new AbortController();
    const { signal } = this.listeners;

    const show = (hash: string, announce = false) => {
      const current = panels.find((panel) => '#' + panel.id === hash) ?? panels[0];
      for (const panel of panels) panel.hidden = panel !== current;
      for (const link of links) {
        if (link.hash === '#' + current.id) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      }
      if (announce) status.textContent = current.querySelector('h3')?.textContent ?? '';
    };

    for (const link of links) link.addEventListener('click', (event) => {
      if (!plainClick(event)) return;
      event.preventDefault();
      history.replaceState(history.state, '', link.hash);
      show(link.hash, true);
    }, { signal });
    const restore = () => show(location.hash);
    window.addEventListener('hashchange', restore, { signal });
    window.addEventListener('popstate', restore, { signal });
    restore();
  }

  disconnectedCallback() { this.listeners?.abort(); }
}

const normalise = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

class SearchablePublications extends HTMLElement {
  private listeners?: AbortController;

  connectedCallback() {
    const form = this.querySelector<HTMLFormElement>('form');
    const search = this.querySelector<HTMLInputElement>('[name="q"]');
    const topic = this.querySelector<HTMLSelectElement>('[name="topic"]');
    const year = this.querySelector<HTMLSelectElement>('[name="year"]');
    const open = this.querySelector<HTMLInputElement>('[name="open"]');
    const count = this.querySelector<HTMLElement>('#publication-meta');
    const empty = this.querySelector<HTMLElement>('#publication-empty');
    if (!form || !search || !topic || !year || !open || !count || !empty) return;
    const records = Array.from(this.querySelectorAll<HTMLElement>('[data-publication]')).map((element) => ({
      element,
      search: normalise(element.dataset.search ?? ''),
      year: element.dataset.year,
      topics: JSON.parse(element.dataset.topics ?? '[]') as string[],
      open: element.dataset.access === 'open',
    }));
    this.listeners = new AbortController();
    const { signal } = this.listeners;

    const filter = () => {
      const words = normalise(search.value.trim()).split(/\s+/).filter(Boolean);
      let shown = 0;
      for (const record of records) {
        const matches = words.every((word) => record.search.includes(word))
          && (!topic.value || record.topics.includes(topic.value))
          && (!year.value || record.year === year.value)
          && (!open.checked || record.open);
        record.element.hidden = !matches;
        if (matches) shown++;
      }
      count.textContent = `${shown} of ${records.length} publications`;
      empty.hidden = shown !== 0;
    };
    const restore = () => {
      const params = new URLSearchParams(location.search);
      search.value = params.get('q') ?? '';
      topic.value = params.get('topic') ?? '';
      year.value = params.get('year') ?? '';
      open.checked = params.get('open') === '1';
      filter();
    };
    const update = () => {
      filter();
      const url = new URL(location.href);
      const values = { q: search.value.trim(), topic: topic.value, year: year.value, open: open.checked ? '1' : '' };
      for (const [key, value] of Object.entries(values)) {
        if (value) url.searchParams.set(key, value);
        else url.searchParams.delete(key);
      }
      if (url.href !== location.href) history.replaceState(history.state, '', url.href);
    };

    form.addEventListener('submit', (event) => { event.preventDefault(); update(); }, { signal });
    form.addEventListener('input', update, { signal });
    form.addEventListener('reset', () => requestAnimationFrame(update), { signal });
    window.addEventListener('popstate', restore, { signal });
    this.addEventListener('click', (event) => {
      if (!plainClick(event) || !(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLElement>('[data-archive-topic]');
      if (!link || !link.dataset.archiveTopic) return;
      event.preventDefault();
      topic.value = link.dataset.archiveTopic;
      update();
      topic.focus();
    }, { signal });
    restore();
    form.hidden = false;
  }

  disconnectedCallback() { this.listeners?.abort(); }
}

if (!customElements.get('research-explorer')) customElements.define('research-explorer', ResearchExplorer);
if (!customElements.get('searchable-publications')) customElements.define('searchable-publications', SearchablePublications);

function openMenus() {
  return Array.from(document.querySelectorAll<HTMLDetailsElement>('[data-nav-menu][open]'));
}

document.addEventListener('toggle', (event) => {
  const detail = event.target;
  if (!(detail instanceof HTMLDetailsElement) || !detail.open) return;
  if (detail.hasAttribute('data-nav-menu')) {
    for (const other of openMenus()) {
      if (other !== detail && !other.contains(detail) && !detail.contains(other)) other.open = false;
    }
  }
  const frame = detail.querySelector<HTMLElement>('[data-pdf-src]');
  if (!frame?.dataset.pdfSrc || frame.querySelector('iframe')) return;
  const iframe = document.createElement('iframe');
  iframe.title = 'PDF preview: ' + (frame.dataset.pdfTitle || 'Publication');
  iframe.src = frame.dataset.pdfSrc + '#view=FitH';
  iframe.loading = 'lazy';
  frame.appendChild(iframe);
}, true);

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  const menus = openMenus().reverse();
  const open = menus.find((menu) => menu.contains(document.activeElement)) ?? menus[0];
  if (!open) return;
  open.open = false;
  open.querySelector<HTMLElement>('summary')?.focus();
  event.preventDefault();
});

document.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) return;
  if (!event.target.closest('[data-nav-menu]') || event.target.closest('[data-nav-menu] a')) {
    for (const menu of openMenus()) menu.open = false;
  }
});

document.addEventListener('click', async (event) => {
  if (!(event.target instanceof Element)) return;
  const button = event.target.closest<HTMLButtonElement>('.copy-citation[data-citation]');
  if (!button?.dataset.citation) return;
  const text = document.getElementById(button.dataset.citation);
  const section = button.closest('.citation-section');
  const status = section?.querySelector<HTMLElement>('.copy-status');
  if (!(text instanceof HTMLTextAreaElement) || !section || !status) return;
  try {
    await navigator.clipboard.writeText(text.value);
    status.textContent = 'Citation copied.';
  } catch {
    for (const item of section.querySelectorAll<HTMLElement>('.citation-fallback')) item.hidden = false;
    text.focus();
    text.select();
    status.textContent = 'Use your keyboard or device menu to copy the selected citation.';
  }
});

function enableCopy() {
  for (const button of document.querySelectorAll<HTMLButtonElement>('.copy-citation')) button.hidden = false;
}
enableCopy();
document.addEventListener('astro:page-load', enableCopy);
