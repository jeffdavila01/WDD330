import { getLocalStorage, setLocalStorage, updateCartBadge } from './utils.mjs';

export default class CheckoutProcess {
  constructor(container) {
    this.container = container;
    this.cartKey = 'tg-cart';
    this.orderKey = 'tg-last-order';
  }

  init() {
    const items = getLocalStorage(this.cartKey) || [];
    if (!items.length) {
      const lastOrder = getLocalStorage(this.orderKey);
      if (lastOrder) {
        this.renderConfirmation(lastOrder);
      } else {
        this.container.innerHTML = `
          <div class="empty-state">
            <h2>No items ready for checkout</h2>
            <p style="margin:0.6rem 0 1.2rem;">Add outdoor gear to your pack before checking out.</p>
            <a href="/index.html" class="btn-primary">Back to Shop</a>
          </div>
        `;
      }
      return;
    }

    this.renderForm(items);
    this.bindValidationAndSubmit(items);
  }

  calculateTotals(items) {
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shipping = subtotal >= 100 ? 0 : 8.99;
    const tax = subtotal * 0.06;
    const total = subtotal + shipping + tax;
    return { subtotal, shipping, tax, total };
  }

  renderForm(items) {
    const { subtotal, shipping, tax, total } = this.calculateTotals(items);
    const itemsListHtml = items
      .map(
        (item) => `
        <div class="summary-row">
          <span>${item.title} &times; ${item.quantity}</span>
          <strong>$${(item.price * item.quantity).toFixed(2)}</strong>
        </div>
      `
      )
      .join('');

    this.container.innerHTML = `
      <form id="checkout-form" class="checkout-form-card" novalidate>
        <h2>Shipping &amp; Contact Details</h2>

        <div class="form-row">
          <label for="full-name">Full Name</label>
          <input type="text" id="full-name" name="fullName" required autocomplete="name" />
          <small class="error-text" data-for="full-name"></small>
        </div>

        <div class="form-row">
          <label for="email">Email Address</label>
          <input type="email" id="email" name="email" required autocomplete="email" />
          <small class="error-text" data-for="email"></small>
        </div>

        <div class="form-row">
          <label for="street">Street Address</label>
          <input type="text" id="street" name="street" required autocomplete="street-address" />
          <small class="error-text" data-for="street"></small>
        </div>

        <div class="form-grid-2">
          <div class="form-row">
            <label for="city">City</label>
            <input type="text" id="city" name="city" required autocomplete="address-level2" />
            <small class="error-text" data-for="city"></small>
          </div>
          <div class="form-row">
            <label for="zip">Postal / ZIP Code</label>
            <input type="text" id="zip" name="zip" required autocomplete="postal-code" />
            <small class="error-text" data-for="zip"></small>
          </div>
        </div>

        <div class="form-row">
          <label for="card-last4">Card Number (Simulated)</label>
          <input type="text" id="card-last4" name="card" inputmode="numeric" placeholder="4242 4242 4242 4242" required />
          <small class="error-text" data-for="card"></small>
        </div>

        <button type="submit" class="btn-primary" style="width:100%;margin-top:0.5rem;">Place Order</button>
      </form>

      <aside class="order-summary-card">
        <h2>Order Summary</h2>
        <div class="checkout-items">${itemsListHtml}</div>
        <div class="summary-row" style="margin-top:0.8rem;"><span>Subtotal</span><span>$${subtotal.toFixed(2)}</span></div>
        <div class="summary-row"><span>Shipping</span><span>$${shipping.toFixed(2)}</span></div>
        <div class="summary-row"><span>Tax (6%)</span><span>$${tax.toFixed(2)}</span></div>
        <div class="summary-row summary-total"><span>Total</span><span>$${total.toFixed(2)}</span></div>
      </aside>
    `;
  }

  setError(inputId, message) {
    const input = this.container.querySelector(`#${inputId}`);
    const errEl = this.container.querySelector(`.error-text[data-for="${inputId}"]`);
    if (input) input.classList.toggle('input-invalid', Boolean(message));
    if (errEl) errEl.textContent = message || '';
  }

  validateField(fieldId) {
    const input = this.container.querySelector(`#${fieldId}`);
    if (!input) return true;
    const val = input.value.trim();

    if (fieldId === 'full-name') {
      if (val.length < 2) {
        this.setError(fieldId, 'Please enter your full name.');
        return false;
      }
    } else if (fieldId === 'email') {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        this.setError(fieldId, 'Enter a valid email address.');
        return false;
      }
    } else if (fieldId === 'street') {
      if (val.length < 4) {
        this.setError(fieldId, 'Enter a valid street address.');
        return false;
      }
    } else if (fieldId === 'city') {
      if (val.length < 2) {
        this.setError(fieldId, 'Enter a destination city.');
        return false;
      }
    } else if (fieldId === 'zip') {
      if (!/^[A-Za-z0-9\s-]{3,10}$/.test(val)) {
        this.setError(fieldId, 'Enter a valid postal/ZIP code.');
        return false;
      }
    } else if (fieldId === 'card-last4') {
      const digits = val.replace(/\D/g, '');
      if (digits.length < 12 || digits.length > 19) {
        this.setError(fieldId, 'Enter a 12-to-19 digit card number.');
        return false;
      }
    }

    this.setError(fieldId, '');
    return true;
  }

  bindValidationAndSubmit(items) {
    const form = this.container.querySelector('#checkout-form');
    const fields = ['full-name', 'email', 'street', 'city', 'zip', 'card-last4'];

    fields.forEach((id) => {
      const el = form.querySelector(`#${id}`);
      el.addEventListener('blur', () => this.validateField(id));
      el.addEventListener('input', () => {
        if (el.classList.contains('input-invalid')) this.validateField(id);
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const allValid = fields.map((id) => this.validateField(id)).every(Boolean);
      if (!allValid) {
        const firstInvalid = form.querySelector('.input-invalid');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const totals = this.calculateTotals(items);
      const digits = form.querySelector('#card-last4').value.replace(/\D/g, '');
      const order = {
        orderId: 'TG-' + Math.floor(100000 + Math.random() * 900000),
        createdAt: new Date().toLocaleString(),
        customer: {
          fullName: form.querySelector('#full-name').value.trim(),
          email: form.querySelector('#email').value.trim(),
          street: form.querySelector('#street').value.trim(),
          city: form.querySelector('#city').value.trim(),
          zip: form.querySelector('#zip').value.trim(),
          cardLast4: digits.slice(-4)
        },
        items,
        totals
      };

      setLocalStorage(this.orderKey, order);
      localStorage.removeItem(this.cartKey);
      updateCartBadge();
      this.renderConfirmation(order);
    });
  }

  renderConfirmation(order) {
    const orderedItemsHtml = order.items
      .map(
        (item) => `
        <div class="summary-row">
          <span>${item.title} &times; ${item.quantity}</span>
          <strong>$${(item.price * item.quantity).toFixed(2)}</strong>
        </div>
      `
      )
      .join('');

    this.container.innerHTML = `
      <div class="confirmation-card" style="grid-column:1/-1;">
        <span class="stock-pill">Order Confirmed</span>
        <h2>Thank you, ${order.customer.fullName}!</h2>
        <p class="muted-dark">Order <strong>${order.orderId}</strong> &middot; Placed ${order.createdAt}</p>
        <p style="margin-top:0.5rem;">Shipping to: ${order.customer.street}, ${order.customer.city} ${order.customer.zip} &middot; Card ending in &bull;&bull;&bull;&bull; ${order.customer.cardLast4}</p>
        <div class="confirmation-items">${orderedItemsHtml}</div>
        <div class="summary-row summary-total">
          <span>Total Paid</span>
          <span>$${Number(order.totals.total).toFixed(2)}</span>
        </div>
        <div style="margin-top:1.25rem;display:flex;gap:0.75rem;flex-wrap:wrap;">
          <a href="/index.html" class="btn-primary">Continue Shopping</a>
          <button type="button" id="print-receipt-btn" class="qty-btn" style="width:auto;padding:0.65rem 1.1rem;">Print Receipt</button>
        </div>
      </div>
    `;

    const printBtn = this.container.querySelector('#print-receipt-btn');
    if (printBtn) {
      printBtn.addEventListener('click', () => window.print());
    }
  }
}