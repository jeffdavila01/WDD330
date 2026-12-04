import { getLocalStorage, renderListWithTemplate, setLocalStorage, updateCartBadge } from './utils.mjs';

function productCardTemplate(product) {
  const hasDiscount = product.discountPercentage >= 5;
  const rating = Number(product.rating || 0).toFixed(1);
  return `
    <article class="product-card">
      ${hasDiscount ? `<span class="discount-badge">-${Math.round(product.discountPercentage)}%</span>` : ''}
      <a href="/WDD330/src/product/index.html?id=${product.id}" class="card-media">
        <img src="${product.thumbnail}" alt="${product.title}" loading="lazy" />
      </a>
      <div class="card-body">
        <p class="card-category">${product.brand || product.category}</p>
        <h3 class="card-title">
          <a href="/WDD330/src/product/index.html?id=${product.id}">${product.title}</a>
        </h3>
        <div class="card-meta">
          <span class="card-price">$${Number(product.price).toFixed(2)}</span>
          <span class="card-rating">&#9733; ${rating}</span>
        </div>
        <button type="button" class="btn-add-cart" data-id="${product.id}">Add to Cart</button>
      </div>
    </article>
  `;
}

export default class ProductList {
  constructor(dataSource, listElement) {
    this.dataSource = dataSource;
    this.listElement = listElement;
    this.allProducts = [];
    this.filteredProducts = [];
    this.selectedCategories = new Set();
    this.sortBy = 'featured';
  }

  async init() {
    this.allProducts = await this.dataSource.getAllOutdoorProducts();
    this.filteredProducts = [...this.allProducts];
    this.render(this.filteredProducts);
    this.bindAddToCart();
    return this.allProducts;
  }

  render(list) {
    const countEl = document.querySelector('#results-count');
    if (countEl) {
      countEl.textContent = `${list.length} item${list.length === 1 ? '' : 's'} shown`;
    }
    if (!list.length) {
      this.listElement.innerHTML = `<p class="empty-state">No outdoor gear matched your filter or search. Try clearing filters.</p>`;
      return;
    }
    renderListWithTemplate(productCardTemplate, this.listElement, list);
  }

  applyFiltersAndSort() {
    let items = [...this.allProducts];
    if (this.selectedCategories.size > 0) {
      items = items.filter((p) => this.selectedCategories.has(p.category));
    }
    if (this.sortBy === 'price-asc') {
      items.sort((a, b) => a.price - b.price);
    } else if (this.sortBy === 'price-desc') {
      items.sort((a, b) => b.price - a.price);
    } else if (this.sortBy === 'rating-desc') {
      items.sort((a, b) => b.rating - a.rating);
    }
    this.filteredProducts = items;
    this.render(this.filteredProducts);
  }

  setCategories(categorySet) {
    this.selectedCategories = categorySet;
    this.applyFiltersAndSort();
  }

  setSort(sortValue) {
    this.sortBy = sortValue;
    this.applyFiltersAndSort();
  }

  async search(query) {
    const trimmed = query.trim();
    if (!trimmed) {
      this.allProducts = await this.dataSource.getAllOutdoorProducts();
    } else {
      this.allProducts = await this.dataSource.searchProducts(trimmed);
    }
    this.selectedCategories.clear();
    document.querySelectorAll('input[name="category"]').forEach((cb) => (cb.checked = false));
    this.applyFiltersAndSort();
  }

  bindAddToCart() {
    this.listElement.addEventListener('click', (e) => {
      const btn = e.target.closest('.btn-add-cart');
      if (!btn) return;
      const id = Number(btn.dataset.id);
      const product = this.allProducts.find((p) => p.id === id);
      if (!product) return;

      const cart = getLocalStorage('tg-cart') || [];
      const existing = cart.find((item) => item.id === product.id);
      if (existing) {
        existing.quantity += 1;
      } else {
        cart.push({
          id: product.id,
          title: product.title,
          price: product.price,
          thumbnail: product.thumbnail,
          quantity: 1
        });
      }
      setLocalStorage('tg-cart', cart);
      updateCartBadge();

      const originalText = btn.textContent;
      btn.textContent = 'Added!';
      btn.classList.add('added');
      setTimeout(() => {
        btn.textContent = originalText;
        btn.classList.remove('added');
      }, 900);
    });
  }
}