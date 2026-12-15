/**
 * AuraGear Store — Shopping Cart Module (js/cart.js)
 * Handles cart state, LocalStorage persistence, quantity controls,
 * dynamic VAT calculation via centralized VAT_RATE, and UI rendering.
 */

(function () {
  "use strict";

  // Centralized VAT rate (adjust here to update all VAT calculations across the site)
  const VAT_RATE = 0.15;
  const STORAGE_KEY = "auragear_cart_v1";

  // Determine relative root path so assets/links work from both root and /product-details/
  const basePath = window.location.pathname.includes("/product-details/") ? "../" : "";

  // Centralized product catalog
  const PRODUCTS = {
    "product-1": {
      id: "product-1",
      name: "AuraSound Pro Wireless Headphones",
      price: 199.0,
      image: "assets/images/product-1.svg",
      detailUrl: "product-details/product-1.html"
    },
    "product-2": {
      id: "product-2",
      name: "PulseFit S4 Smart Watch",
      price: 249.0,
      image: "assets/images/product-2.svg",
      detailUrl: "product-details/product-2.html"
    },
    "product-3": {
      id: "product-3",
      name: "KeyCraft K87 Mechanical Keyboard",
      price: 129.0,
      image: "assets/images/product-3.svg",
      detailUrl: "product-details/product-3.html"
    },
    "product-4": {
      id: "product-4",
      name: "LuminaDesk Smart LED Lamp",
      price: 79.0,
      image: "assets/images/product-4.svg",
      detailUrl: "product-details/product-4.html"
    }
  };

  /**
   * Format a numeric value as USD currency.
   * @param {number} amount
   * @returns {string}
   */
  function formatCurrency(amount) {
    return "$" + amount.toFixed(2);
  }

  /**
   * Load cart items array from LocalStorage safely.
   * @returns {Array<{id: string, quantity: number}>}
   */
  function loadCart() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(
        (item) =>
          item &&
          typeof item.id === "string" &&
          PRODUCTS[item.id] &&
          Number.isInteger(item.quantity) &&
          item.quantity > 0
      );
    } catch (error) {
      console.error("Failed to load cart from LocalStorage:", error);
      return [];
    }
  }

  /**
   * Save cart items array to LocalStorage.
   * @param {Array<{id: string, quantity: number}>} cart
   */
  function saveCart(cart) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch (error) {
      console.error("Failed to save cart to LocalStorage:", error);
    }
  }

  let cart = loadCart();

  /**
   * Calculate total item count, subtotal, VAT, and grand total.
   * @param {Array<{id: string, quantity: number}>} items
   */
  function calculateTotals(items) {
    let itemCount = 0;
    let subtotal = 0;

    items.forEach((item) => {
      const product = PRODUCTS[item.id];
      if (product) {
        itemCount += item.quantity;
        subtotal += product.price * item.quantity;
      }
    });

    const vat = subtotal * VAT_RATE;
    const total = subtotal + vat;

    return {
      itemCount,
      subtotal,
      vat,
      total
    };
  }

  /**
   * Show a brief toast notification.
   * @param {string} message
   */
  function showToast(message) {
    const container = document.getElementById("toast-container");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
      toast.remove();
    }, 2600);
  }

  /**
   * Add a product to the cart or increment its quantity.
   * @param {string} productId
   * @param {number} quantity
   */
  function addToCart(productId, quantity) {
    const product = PRODUCTS[productId];
    if (!product) return;

    const qtyToAdd = Number.isInteger(quantity) && quantity > 0 ? quantity : 1;
    const existing = cart.find((item) => item.id === productId);

    if (existing) {
      existing.quantity += qtyToAdd;
    } else {
      cart.push({ id: productId, quantity: qtyToAdd });
    }

    saveCart(cart);
    renderCart();
    showToast(`Added "${product.name}" to cart`);
  }

  /**
   * Update an existing item's quantity by delta (+1 or -1).
   * Removes the item if quantity drops to 0 or below.
   * @param {string} productId
   * @param {number} delta
   */
  function updateQuantity(productId, delta) {
    const index = cart.findIndex((item) => item.id === productId);
    if (index === -1) return;

    cart[index].quantity += delta;
    if (cart[index].quantity <= 0) {
      cart.splice(index, 1);
    }

    saveCart(cart);
    renderCart();
  }

  /**
   * Remove a product completely from the cart.
   * @param {string} productId
   */
  function removeFromCart(productId) {
    cart = cart.filter((item) => item.id !== productId);
    saveCart(cart);
    renderCart();
  }

  /**
   * Empty the entire cart.
   */
  function clearCart() {
    cart = [];
    saveCart(cart);
    renderCart();
  }

  /**
   * Render the cart drawer UI, empty state, badge counts, and VAT totals.
   */
  function renderCart() {
    const totals = calculateTotals(cart);

    // Update all header/page cart count badges
    document.querySelectorAll("[data-cart-count]").forEach((badge) => {
      badge.textContent = String(totals.itemCount);
    });

    const itemsContainer = document.getElementById("cart-items-container");
    const emptyState = document.getElementById("cart-empty-state");
    const footerEl = document.getElementById("cart-drawer-footer");
    const subtotalEl = document.getElementById("cart-subtotal");
    const vatLabelEl = document.getElementById("cart-vat-label");
    const vatEl = document.getElementById("cart-vat");
    const totalEl = document.getElementById("cart-total");

    if (!itemsContainer || !emptyState || !footerEl) return;

    if (vatLabelEl) {
      const vatPercent = Math.round(VAT_RATE * 100);
      vatLabelEl.textContent = `VAT (${vatPercent}%)`;
    }

    if (cart.length === 0) {
      itemsContainer.innerHTML = "";
      emptyState.style.display = "block";
      footerEl.style.display = "none";
      return;
    }

    emptyState.style.display = "none";
    footerEl.style.display = "block";

    itemsContainer.innerHTML = cart
      .map((item) => {
        const product = PRODUCTS[item.id];
        const lineSubtotal = product.price * item.quantity;

        return `
          <div class="cart-item" data-cart-item="${product.id}">
            <img class="cart-item-img" src="${basePath}${product.image}" alt="${product.name}" />
            <div>
              <div class="cart-item-title">
                <a href="${basePath}${product.detailUrl}">${product.name}</a>
              </div>
              <div class="cart-item-meta">${formatCurrency(product.price)} each</div>
              <div class="cart-item-controls">
                <div class="cart-qty-box">
                  <button type="button" class="cart-qty-btn" data-qty-decrease="${product.id}" aria-label="Decrease quantity of ${product.name}">-</button>
                  <span class="cart-qty-value">${item.quantity}</span>
                  <button type="button" class="cart-qty-btn" data-qty-increase="${product.id}" aria-label="Increase quantity of ${product.name}">+</button>
                </div>
                <span class="cart-item-subtotal">${formatCurrency(lineSubtotal)}</span>
                <button type="button" class="cart-remove-btn" data-remove-item="${product.id}">Remove</button>
              </div>
            </div>
          </div>
        `;
      })
      .join("");

    if (subtotalEl) subtotalEl.textContent = formatCurrency(totals.subtotal);
    if (vatEl) vatEl.textContent = formatCurrency(totals.vat);
    if (totalEl) totalEl.textContent = formatCurrency(totals.total);
  }

  /**
   * Inject the shared Cart Drawer, Overlay, and Toast container into the DOM.
   */
  function mountCartDrawer() {
    if (document.getElementById("cart-drawer")) return;

    const wrapper = document.createElement("div");
    wrapper.innerHTML = `
      <div id="cart-overlay" class="cart-overlay" aria-hidden="true"></div>
      <aside id="cart-drawer" class="cart-drawer" aria-label="Shopping Cart" aria-hidden="true">
        <div class="cart-drawer-header">
          <h2>Shopping Cart (<span data-cart-count>0</span>)</h2>
          <button type="button" id="cart-close-btn" class="cart-close-btn" aria-label="Close shopping cart">&times;</button>
        </div>
        <div class="cart-drawer-body">
          <div id="cart-empty-state" class="cart-empty-state">
            <p>Your shopping cart is currently empty.</p>
            <a href="${basePath}products.html" class="btn btn-primary btn-sm">Browse Products</a>
          </div>
          <div id="cart-items-container" class="cart-items-list"></div>
        </div>
        <div id="cart-drawer-footer" class="cart-drawer-footer">
          <div class="cart-summary-rows">
            <div class="cart-summary-row">
              <span>Products Subtotal</span>
              <strong id="cart-subtotal">$0.00</strong>
            </div>
            <div class="cart-summary-row">
              <span id="cart-vat-label">VAT</span>
              <strong id="cart-vat">$0.00</strong>
            </div>
            <div class="cart-summary-row total">
              <span>Total (incl. VAT)</span>
              <span id="cart-total">$0.00</span>
            </div>
          </div>
          <div class="cart-footer-actions">
            <button type="button" id="cart-checkout-btn" class="btn btn-primary btn-block">Proceed to Demo Checkout</button>
            <button type="button" id="cart-clear-btn" class="btn btn-outline btn-sm btn-block">Clear Cart</button>
          </div>
        </div>
      </aside>
      <div id="toast-container" class="toast-container" aria-live="polite"></div>
    `;
    document.body.appendChild(wrapper);
  }

  function openCart() {
    const drawer = document.getElementById("cart-drawer");
    const overlay = document.getElementById("cart-overlay");
    if (drawer && overlay) {
      drawer.classList.add("open");
      overlay.classList.add("open");
      drawer.setAttribute("aria-hidden", "false");
    }
  }

  function closeCart() {
    const drawer = document.getElementById("cart-drawer");
    const overlay = document.getElementById("cart-overlay");
    if (drawer && overlay) {
      drawer.classList.remove("open");
      overlay.classList.remove("open");
      drawer.setAttribute("aria-hidden", "true");
    }
  }

  /**
   * Initialize cart UI and bind all event listeners using addEventListener.
   */
  function initCart() {
    mountCartDrawer();
    renderCart();

    const closeBtn = document.getElementById("cart-close-btn");
    const overlay = document.getElementById("cart-overlay");
    const clearBtn = document.getElementById("cart-clear-btn");
    const checkoutBtn = document.getElementById("cart-checkout-btn");

    if (closeBtn) closeBtn.addEventListener("click", closeCart);
    if (overlay) overlay.addEventListener("click", closeCart);

    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        clearCart();
        showToast("Cart cleared");
      });
    }

    if (checkoutBtn) {
      checkoutBtn.addEventListener("click", () => {
        const totals = calculateTotals(cart);
        showToast(
          `Demo checkout: ${totals.itemCount} item(s), Total ${formatCurrency(totals.total)} (Frontend only)`
        );
      });
    }

    // Global click delegation for Open Cart, Add to Cart, Quantity, and Remove buttons
    document.addEventListener("click", (event) => {
      const openTrigger = event.target.closest("[data-open-cart]");
      if (openTrigger) {
        openCart();
        return;
      }

      const addTrigger = event.target.closest("[data-add-to-cart]");
      if (addTrigger) {
        const productId = addTrigger.getAttribute("data-add-to-cart");
        const qtyInputSelector = addTrigger.getAttribute("data-qty-input");
        let qty = 1;
        if (qtyInputSelector) {
          const inputEl = document.querySelector(qtyInputSelector);
          if (inputEl) {
            const parsed = parseInt(inputEl.value, 10);
            if (!Number.isNaN(parsed) && parsed > 0) {
              qty = parsed;
            }
          }
        }
        addToCart(productId, qty);
        return;
      }

      const decTrigger = event.target.closest("[data-qty-decrease]");
      if (decTrigger) {
        updateQuantity(decTrigger.getAttribute("data-qty-decrease"), -1);
        return;
      }

      const incTrigger = event.target.closest("[data-qty-increase]");
      if (incTrigger) {
        updateQuantity(incTrigger.getAttribute("data-qty-increase"), 1);
        return;
      }

      const removeTrigger = event.target.closest("[data-remove-item]");
      if (removeTrigger) {
        removeFromCart(removeTrigger.getAttribute("data-remove-item"));
      }
    });

    // Product detail page quantity +/- controls
    const detailDec = document.getElementById("detail-qty-decrease");
    const detailInc = document.getElementById("detail-qty-increase");
    const detailInput = document.getElementById("detail-qty-input");

    if (detailDec && detailInc && detailInput) {
      detailDec.addEventListener("click", () => {
        const current = parseInt(detailInput.value, 10) || 1;
        detailInput.value = String(Math.max(1, current - 1));
      });

      detailInc.addEventListener("click", () => {
        const current = parseInt(detailInput.value, 10) || 1;
        detailInput.value = String(Math.min(99, current + 1));
      });

      detailInput.addEventListener("input", () => {
        const val = parseInt(detailInput.value, 10);
        if (Number.isNaN(val) || val < 1) {
          detailInput.value = "1";
        } else if (val > 99) {
          detailInput.value = "99";
        }
      });
    }

    // Close drawer with Escape key
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeCart();
      }
    });
  }

  document.addEventListener("DOMContentLoaded", initCart);
})();
