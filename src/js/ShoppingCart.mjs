import { getLocalStorage, setLocalStorage, updateCartBadge } from './utils.mjs';

export default class ShoppingCart {
  constructor(container) {
    this.container = container;
    this.key = 'tg-cart';
  }

  init() {
    this.render();
    this.bindEvents();
  }

  getItems() {
    return getLocalStorage(this.key) || [];
  }

  saveItems(items) {
    setLocalStorage(this.key, items);
    updateCartBadge();
    this.render();
  }

  render() {
    const items = this.getItems();
    if (!items.length) {
      this.container.innerHTML = `
        <div class="empty-state">
          <h2>Your pack is currently empty</h2>
          <p style="margin:0.6rem 0 1.2rem;">Browse outdoor footwear, packs, watches, and trail gear to get started.</p>
          <a href="/index.html" class="btn-primary">Explore Gear</a>
        </div>
      `;
      return;
    }

    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shipping = subtotal >= 100 ? 0 : 8.99;
    const tax = subtotal * 0.06;
    const total = subtotal + shipping + tax;

    const rowsHtml = items
      .map(
        (item) => `
        <article class="cart-item" data-id="${item.id}">
          <img src="${item.thumbnail}" alt="${item.title}" />
          <div class="cart-item-info">
            <h3><a href="/WDD330/src/product/index.html?id=${item.id}">${item.title}</a></h3>
            <p class="card-price">$${Number(item.price).toFixed(2)} each</p>
          </div>
          <div class="cart-qty-controls">
            <button type="button" class="qty-btn" data-action="dec" data-id="${item.id}" aria-label="Decrease quantity">-</button>
            <span>${item.quantity}</span>
            <button type="button" class="qty-btn" data-action="inc" data-id="${item.id}" aria-label="Increase quantity">+</button>
          </div>
          <div class="cart-item-total">
            <strong>$${(item.price * item.quantity).toFixed(2)}</strong>
            <button type="button" class="link-btn remove-btn" data-id="${item.id}">Remove</button>
          </div>
        </article>
      `
      )
      .join('');

    this.container.innerHTML = `
      <div class="cart-items-list">${rowsHtml}</div>
      <aside class="order-summary-card">
        <h2>Order Summary</h2>
        <div class="summary-row"><span>Subtotal</span><span>$${subtotal.toFixed(2)}</span></div>
        <div class="summary-row"><span>Shipping ${subtotal >= 100 ? '(Free $100+)' : ''}</span><span>$${shipping.toFixed(2)}</span></div>
        <div class="summary-row"><span>Estimated Tax (6%)</span><span>$${tax.toFixed(2)}</span></div>
        <div class="summary-row summary-total"><span>Total</span><span>$${total.toFixed(2)}</span></div>
        <a href="/WDD330/src/checkout/index.html" class="btn-primary" style="width:100%;text-align:center;margin-top:1rem;">Proceed to Checkout</a>
      </aside>
    `;
  }

  bindEvents() {
    this.container.addEventListener('click', (e) => {
      const qtyBtn = e.target.closest('.qty-btn');
      const removeBtn = e.target.closest('.remove-btn');
      let items = this.getItems();

      if (qtyBtn) {
        const id = Number(qtyBtn.dataset.id);
        const action = qtyBtn.dataset.action;
        items = items
          .map((item) => {
            if (item.id !== id) return item;
            const nextQty = action === 'inc' ? item.quantity + 1 : item.quantity - 1;
            return { ...item, quantity: nextQty };
          })
          .filter((item) => item.quantity > 0);
        this.saveItems(items);
      } else if (removeBtn) {
        const id = Number(removeBtn.dataset.id);
        items = items.filter((item) => item.id !== id);
        this.saveItems(items);
      }
    });
  }
}