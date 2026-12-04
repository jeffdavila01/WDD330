import { loadHeaderFooter, qs } from './utils.mjs';
import ShoppingCart from './ShoppingCart.mjs';

async function init() {
  await loadHeaderFooter();
  const cart = new ShoppingCart(qs('#cart-container'));
  cart.init();

  const searchForm = qs('#global-search-form');
  if (searchForm) {
    searchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      window.location.href = '/index.html';
    });
  }
}

init();