'use strict';

(() => {
  const form = document.getElementById('publication-filters');
  if (!form) return;
  const search = document.getElementById('publication-search');
  const topic = document.getElementById('publication-topic');
  const year = document.getElementById('publication-year');
  const count = document.getElementById('publication-meta');
  const empty = document.getElementById('publication-empty');
  const normalise = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const records = [...document.querySelectorAll('#publication-list .publication')].map(element => ({
    element,
    text: normalise(element.textContent),
    year: element.dataset.year,
    topics: JSON.parse(element.dataset.topics)
  }));
  const filter = () => {
    const terms = normalise(search.value.trim()).split(/\s+/).filter(Boolean);
    let shown = 0;
    records.forEach(record => {
      const matches = terms.every(term => record.text.includes(term)) &&
        (!topic.value || record.topics.includes(topic.value)) && (!year.value || record.year === year.value);
      record.element.hidden = !matches;
      if (matches) shown += 1;
    });
    count.textContent = `${shown} of ${records.length} publications`;
    empty.hidden = shown !== 0;
  };
  const fields = [['q',search],['topic',topic],['year',year]];
  const restore = () => {
    const params = new URLSearchParams(location.search);
    for (const [key,field] of fields) {
      const value = params.get(key) || '';
      field.value = field === search || [...field.options].some(o => o.value === value) ? value : '';
    }
    filter();
  };
  const apply = () => {
    const url = new URL(location.href);
    for (const [key,field] of fields) {
      const value = field.value.trim();
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    if (url.href !== location.href) history.replaceState(null, '', url);
    filter();
  };
  form.hidden = false;
  restore();
  form.addEventListener('submit', event => {event.preventDefault(); apply();});
  form.addEventListener('input', apply);
  form.addEventListener('change', apply);
  form.addEventListener('reset', () => requestAnimationFrame(apply));
  window.addEventListener('popstate', restore);
})();
