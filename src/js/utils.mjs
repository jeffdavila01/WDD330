export function qs(selector, parent = document) { return parent.querySelector(selector); }
export function getLocalStorage(key) { const data = localStorage.getItem(key); return data ? JSON.parse(data) : null; }
export function setLocalStorage(key, data) { localStorage.setItem(key, JSON.stringify(data)); }
export function getParam(param) { return new URLSearchParams(window.location.search).get(param); }
export function renderListWithTemplate(templateFn, parentElement, list, position = 'afterbegin', clear = true) {
  if (!parentElement) return;
  if (clear) parentElement.innerHTML = '';
  parentElement.insertAdjacentHTML(position, list.map(templateFn).join(''));
}
export async function loadTemplate(path) {
  const res = await fetch(path);
  if (!res.ok) throw new Error('Failed to load template: ' + path);
  return res.text();
}
export function updateCartBadge() {
  const badge = qs('#cart-count');
  if (!badge) return;
  const cart = getLocalStorage('tg-cart') || [];
  badge.textContent = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
}
export async function loadHeaderFooter() {
  const headerEl = qs('#main-header');
  const footerEl = qs('#main-footer');
  if (headerEl) { headerEl.innerHTML = await loadTemplate('/WDD330/src/partials/header.html'); updateCartBadge(); }
  if (footerEl) { footerEl.innerHTML = await loadTemplate('/WDD330/src/partials/footer.html'); }
}
