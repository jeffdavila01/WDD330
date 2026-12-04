import { getLocalStorage, setLocalStorage, updateCartBadge } from './utils.mjs';

export default class ProductDetails {
  constructor(productId, dataSource, container) {
    this.productId = productId;
    this.dataSource = dataSource;
    this.container = container;
    this.product = null;
  }

  async init() {
    if (!this.productId) {
      this.container.innerHTML = `<p class="empty-state">No product selected. <a href="/index.html">Return to shop</a>.</p>`;
      return;
    }
    try {
      this.product = await this.dataSource.getProductById(this.productId);
      document.title = `TrailGear | ${this.product.title}`;
      this.render();
      this.bindEvents();
    } catch (err) {
      this.container.innerHTML = `<p class="empty-state">Error loading product: ${err.message}</p>`;
    }
  }

  render() {
    const p = this.product;
    const images = p.images && p.images.length ? p.images : [p.thumbnail];
    const thumbsHtml = images
      .map(
        (img, i) => `
        <button type="button" class="thumb-btn ${i === 0 ? 'active' : ''}" data-src="${img}">
          <img src="${img}" alt="${p.title} view ${i + 1}" />
        </button>
      `
      )
      .join('');

    this.container.innerHTML = `
      <div class="detail-gallery">
        <div class="detail-main-img">
          <img id="active-product-img" src="${images[0]}" alt="${p.title}" />
        </div>
        <div class="detail-thumbs">${thumbsHtml}</div>
      </div>

      <div class="detail-info">
        <p class="card-category">${p.brand || p.category} &middot; SKU: ${p.sku || p.id}</p>
        <h1>${p.title}</h1>
        <div class="detail-meta">
          <span class="detail-price">$${Number(p.price).toFixed(2)}</span>
          <span class="card-rating">&#9733; ${Number(p.rating).toFixed(1)} Rating</span>
          <span class="stock-pill">${p.stock > 0 ? `In Stock (${p.stock})` : 'Out of Stock'}</span>
        </div>
        <p class="detail-desc">${p.description}</p>

        <div class="detail-actions">
          <label class="qty-label">
            Qty:
            <input type="number" id="detail-qty" value="1" min="1" max="${Math.max(1, p.stock)}" />
          </label>
          <button type="button" id="detail-add-btn" class="btn-primary">Add to Cart</button>
        </div>
        <p id="detail-feedback" class="feedback-msg" aria-live="polite"></p>
      </div>
    `;
  }

  bindEvents() {
    this.container.querySelectorAll('.thumb-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.container.querySelector('#active-product-img').src = btn.dataset.src;
        this.container.querySelectorAll('.thumb-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });

    this.container.querySelector('#detail-add-btn').addEventListener('click', () => {
      const qtyInput = this.container.querySelector('#detail-qty');
      const quantity = Math.max(1, parseInt(qtyInput.value, 10) || 1);
      const cart = getLocalStorage('tg-cart') || [];
      const existing = cart.find((item) => item.id === this.product.id);

      if (existing) {
        existing.quantity += quantity;
      } else {
        cart.push({
          id: this.product.id,
          title: this.product.title,
          price: this.product.price,
          thumbnail: this.product.thumbnail,
          quantity
        });
      }

      setLocalStorage('tg-cart', cart);
      updateCartBadge();

      const feedback = this.container.querySelector('#detail-feedback');
      feedback.textContent = `Added ${quantity} x "${this.product.title}" to your cart.`;
    });
  }
}