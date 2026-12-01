'use strict';

// Native details remain usable without this optional enhancement.
(() => {
  const menus = [...document.querySelectorAll('header details')];
  menus.forEach(menu => menu.addEventListener('toggle', () => {
    if (menu.open) menus.forEach(other => {
      if (other !== menu && !other.contains(menu) && !menu.contains(other)) other.open = false;
    });
  }));
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const openMenus = menus.filter(menu => menu.open).reverse();
    const open = openMenus.find(menu => menu.contains(document.activeElement)) || openMenus[0];
    if (!open) return;
    open.open = false;
    open.querySelector('summary').focus();
    event.preventDefault();
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('header details') || event.target.closest('header details a')) {
      menus.forEach(menu => { menu.open = false; });
    }
  });
})();
