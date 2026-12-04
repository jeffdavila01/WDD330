import { loadHeaderFooter, qs } from './utils.mjs';
import ExternalServices from './ExternalServices.mjs';
import ProductList from './ProductList.mjs';
import WeatherWidget from './WeatherWidget.mjs';

function renderCategoryCheckboxes(container) {
  const categories = ExternalServices.getOutdoorCategories();
  container.innerHTML = categories
    .map(
      (cat) => `
      <label class="filter-option">
        <input type="checkbox" name="category" value="${cat.slug}" />
        <span>${cat.label}</span>
      </label>
    `
    )
    .join('');
}

async function init() {
  await loadHeaderFooter();

  const services = new ExternalServices();
  const gridEl = qs('#product-grid');
  const productList = new ProductList(services, gridEl);

  const weatherWidget = new WeatherWidget(services, qs('#weather-box'));
  weatherWidget.init();

  const filterContainer = qs('#category-filters');
  renderCategoryCheckboxes(filterContainer);

  try {
    await productList.init();
  } catch (err) {
    gridEl.innerHTML = `<p class="empty-state">Unable to load products: ${err.message}</p>`;
  }

  filterContainer.addEventListener('change', () => {
    const checked = new Set(
      Array.from(filterContainer.querySelectorAll('input[name="category"]:checked')).map(
        (input) => input.value
      )
    );
    productList.setCategories(checked);
  });

  qs('#clear-filters').addEventListener('click', async () => {
    qs('#search-input').value = '';
    await productList.search('');
  });

  qs('#sort-select').addEventListener('change', (e) => {
    productList.setSort(e.target.value);
  });

  const searchForm = qs('#global-search-form');
  if (searchForm) {
    searchForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const query = qs('#search-input').value;
      await productList.search(query);
    });
  }
}

init();