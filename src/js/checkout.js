import { loadHeaderFooter, qs } from './utils.mjs';
import CheckoutProcess from './CheckoutProcess.mjs';

async function init() {
  await loadHeaderFooter();
  const checkout = new CheckoutProcess(qs('#checkout-container'));
  checkout.init();

  const searchForm = qs('#global-search-form');
  if (searchForm) {
    searchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      window.location.href = '/index.html';
    });
  }
}

init();