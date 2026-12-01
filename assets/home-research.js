'use strict';

(() => {
  const explorer = document.getElementById('research');
  if (!explorer) return;

  const topics = [...explorer.querySelectorAll('.research-topic')];
  const panels = new Map([...explorer.querySelectorAll('.research-panel')].map(panel => ['#' + panel.id, panel]));
  const status = document.getElementById('research-status');
  const defaultTopic = topics[0].hash;
  let activeTopic;

  function show(hash, announce = false) {
    const selection = panels.has(hash) ? hash : defaultTopic;
    if (selection === activeTopic) return;
    activeTopic = selection;
    for (const [id, panel] of panels) panel.hidden = id !== selection;
    topics.forEach(topic => {
      if (topic.hash === selection) topic.setAttribute('aria-current', 'true');
      else topic.removeAttribute('aria-current');
    });
    if (announce) {
      const panel = panels.get(selection);
      status.textContent = panel.querySelector('h3').textContent + ': ' + panel.querySelectorAll('.home-paper').length + ' publications.';
    }
  }

  topics.forEach(topic => topic.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (topic.hash === activeTopic) return;
    history.pushState(null, '', topic.hash);
    show(topic.hash, true);
  }));
  window.addEventListener('hashchange', () => show(location.hash, true));
  window.addEventListener('popstate', () => show(location.hash, true));
  show(location.hash);
})();
