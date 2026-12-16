/**
 * ============================================================================
 * CAFE WEBSITE APPLICATION SCRIPT
 * - Reads all cafe details strictly from window.CAFE_CONFIG (config.js)
 * - Powers Home, Menu & Order, and About & Contact pages
 * - Shared slide-in Cart Drawer with localStorage persistence & WhatsApp checkout
 * - Cinematic Scroll-Choreographed Three.js (r128) 3D Coffee Scene
 * ============================================================================
 */

(function () {
  "use strict";

  const CONFIG = window.CAFE_CONFIG || {};
  const CART_STORAGE_KEY = "cafe_site_cart_v1";
  const CUSTOMER_STORAGE_KEY = "cafe_site_customer_v1";

  // --------------------------------------------------------------------------
  // HELPERS
  // --------------------------------------------------------------------------
  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatPrice(amount) {
    const symbol = CONFIG.currencySymbol || "₹";
    return `${symbol}${Number(amount || 0).toLocaleString("en-IN")}`;
  }

  function buildWhatsAppUrl(message) {
    const num = String(CONFIG.whatsappNumber || "").replace(/[^\d]/g, "");
    const encoded = encodeURIComponent(message);
    return `https://wa.me/${num}?text=${encoded}`;
  }

  function buildMapsDirectionsUrl(query) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query || "")}`;
  }

  function buildMapsEmbedUrl(query) {
    return `https://maps.google.com/maps?q=${encodeURIComponent(query || "")}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
  }

  function getMenuItemById(id) {
    return (CONFIG.menu || []).find((item) => item.id === id);
  }

  function showToast(message) {
    const container = document.getElementById("toastContainer");
    if (!container) return;
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(8px)";
      toast.style.transition = "opacity 0.25s ease, transform 0.25s ease";
      setTimeout(() => toast.remove(), 260);
    }, 2600);
  }

  function getFeatureSvg(iconName) {
    const icons = {
      coffee:
        '<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/></svg>',
      oven:
        '<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2c2 3 5 4.5 5 8a5 5 0 1 1-10 0c0-1.7.7-3.3 1.7-4.5"/><path d="M9.5 14.5A2.5 2.5 0 0 0 12 17a2.5 2.5 0 0 0 2.5-2.5c0-1.5-1.5-2.5-2.5-4-1 1.5-2.5 2.5-2.5 4z"/></svg>',
      spark:
        '<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
      heart:
        '<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>'
    };
    return icons[iconName] || icons.spark;
  }

  function renderStars(count) {
    const n = Math.max(1, Math.min(5, Number(count) || 5));
    return "★".repeat(n) + "☆".repeat(5 - n);
  }

  // --------------------------------------------------------------------------
  // CART STATE (localStorage)
  // --------------------------------------------------------------------------
  let cart = loadCart();
  let orderMode = "Delivery";

  function loadCart() {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch (e) {
      // ignore storage quota issues
    }
  }

  function loadCustomerDraft() {
    try {
      const raw = localStorage.getItem(CUSTOMER_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function saveCustomerDraft(data) {
    try {
      localStorage.setItem(CUSTOMER_STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      // ignore
    }
  }

  function getCartCount() {
    return cart.reduce((sum, entry) => sum + (Number(entry.qty) || 0), 0);
  }

  function getCartSubtotal() {
    return cart.reduce((sum, entry) => {
      const item = getMenuItemById(entry.id) || entry;
      return sum + (Number(item.price) || 0) * (Number(entry.qty) || 0);
    }, 0);
  }

  function addToCart(itemId) {
    const item = getMenuItemById(itemId);
    if (!item) return;

    const existing = cart.find((entry) => entry.id === itemId);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({
        id: item.id,
        name: item.name,
        price: item.price,
        qty: 1
      });
    }
    saveCart();
    updateCartUI();
    showToast(`Added "${item.name}" to cart`);
  }

  function changeCartQty(itemId, delta) {
    const index = cart.findIndex((entry) => entry.id === itemId);
    if (index === -1) return;
    cart[index].qty += delta;
    if (cart[index].qty <= 0) {
      cart.splice(index, 1);
    }
    saveCart();
    updateCartUI();
  }

  function removeFromCart(itemId) {
    cart = cart.filter((entry) => entry.id !== itemId);
    saveCart();
    updateCartUI();
  }

  // --------------------------------------------------------------------------
  // SHARED CHROME: SEO, HEADER, SCROLL PROGRESS, CURSOR SPOTLIGHT, FOOTER
  // --------------------------------------------------------------------------
  function hydrateSeoAndBrand() {
    const page = document.body.dataset.page || "home";
    const seo = (CONFIG.seo && CONFIG.seo[page]) || {};
    if (seo.title) {
      document.title = seo.title;
    }
    if (seo.description) {
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) metaDesc.setAttribute("content", seo.description);
    }

    document.querySelectorAll("[data-brand-name]").forEach((el) => {
      el.textContent = CONFIG.cafeName || "Your Cafe Name";
    });
    document.querySelectorAll("[data-brand-monogram]").forEach((el) => {
      el.textContent = CONFIG.monogram || "YC";
    });
  }

  function initNavigationAndScroll() {
    const header = document.getElementById("siteHeader");
    const toggle = document.getElementById("mobileNavToggle");
    const drawer = document.getElementById("mobileNavDrawer");

    function updateScrollEffects() {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      document.documentElement.style.setProperty("--scroll-pct", pct.toFixed(4));
      if (header) {
        header.classList.toggle("scrolled", window.scrollY > 18);
      }
    }

    window.addEventListener("scroll", updateScrollEffects, { passive: true });
    updateScrollEffects();

    if (toggle && drawer) {
      toggle.addEventListener("click", () => {
        const isOpen = toggle.getAttribute("aria-expanded") === "true";
        toggle.setAttribute("aria-expanded", String(!isOpen));
        drawer.hidden = isOpen;
      });
    }

    // Cursor-reactive specular spotlight (desktop hover devices only to keep mobile lag-free)
    if (window.matchMedia && window.matchMedia("(hover: hover)").matches) {
      document.addEventListener(
        "pointermove",
        (e) => {
          const card = e.target.closest(".glass-card, .glass-panel");
          if (!card) return;
          const rect = card.getBoundingClientRect();
          card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
          card.style.setProperty("--my", `${e.clientY - rect.top}px`);
        },
        { passive: true }
      );
    }
  }

  function renderMobileQuickBar() {
    if (document.getElementById("mobileQuickBar")) return;
    const bar = document.createElement("nav");
    bar.id = "mobileQuickBar";
    bar.className = "mobile-quick-bar";
    bar.setAttribute("aria-label", "Mobile quick actions");
    bar.innerHTML = `
      <a href="./menu.html" class="mqb-btn">Menu</a>
      <button type="button" class="mqb-btn mqb-btn-gold" id="mqbCartBtn">
        Cart (<span id="mqbCartCount">0</span>) &bull; <span id="mqbCartTotal">${formatPrice(0)}</span>
      </button>
      <a href="tel:${escapeHtml(CONFIG.phoneTel || "")}" class="mqb-btn">Call</a>
    `;
    document.body.appendChild(bar);
    const mqbCartBtn = document.getElementById("mqbCartBtn");
    if (mqbCartBtn) mqbCartBtn.addEventListener("click", openCartDrawer);
  }

  function renderSharedFooter() {
    const footer = document.getElementById("sharedFooter");
    if (!footer) return;

    const hoursHtml = (CONFIG.openingHours || [])
      .map((h) => `<li><span>${escapeHtml(h.day)}:</span> ${escapeHtml(h.time)}</li>`)
      .join("");

    const year = new Date().getFullYear();
    const cafeName = escapeHtml(CONFIG.cafeName || "Your Cafe Name");
    const monogram = escapeHtml(CONFIG.monogram || "YC");

    footer.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div class="footer-brand">
            <a href="./index.html" class="brand">
              <span class="brand-mark">${monogram}</span>
              <span class="brand-name">${cafeName}</span>
            </a>
            <p>${escapeHtml((CONFIG.footer && CONFIG.footer.description) || CONFIG.heroIntro || "")}</p>
          </div>

          <div class="footer-col">
            <h4>Explore</h4>
            <ul class="footer-links">
              <li><a href="./index.html">Home</a></li>
              <li><a href="./menu.html">Menu &amp; Order</a></li>
              <li><a href="./contact.html">About &amp; Contact</a></li>
              <li><a href="./contact.html#faq">FAQs</a></li>
            </ul>
          </div>

          <div class="footer-col">
            <h4>Order &amp; Connect</h4>
            <ul class="footer-links">
              <li><a href="tel:${escapeHtml(CONFIG.phoneTel || "")}">Call: ${escapeHtml(CONFIG.phoneDisplay || "")}</a></li>
              <li><a href="${escapeHtml(buildWhatsAppUrl("Hi! I'd like to enquire about an order at " + (CONFIG.cafeName || "")))}" target="_blank" rel="noopener noreferrer">WhatsApp Order</a></li>
              <li><a href="${escapeHtml(CONFIG.zomatoUrl || "#")}" target="_blank" rel="noopener noreferrer">Order on Zomato</a></li>
              <li><a href="${escapeHtml(CONFIG.swiggyUrl || "#")}" target="_blank" rel="noopener noreferrer">Order on Swiggy</a></li>
            </ul>
          </div>

          <div class="footer-col">
            <h4>Visit &amp; Hours</h4>
            <ul class="footer-links">
              <li>${escapeHtml(CONFIG.address || "")}</li>
              ${hoursHtml}
              <li><a href="${escapeHtml(buildMapsDirectionsUrl(CONFIG.mapQuery))}" target="_blank" rel="noopener noreferrer">Get Directions &nearr;</a></li>
            </ul>
          </div>
        </div>

        <div class="footer-bottom">
          <span>&copy; ${year} ${cafeName}. All rights reserved.</span>
          <span>${escapeHtml((CONFIG.footer && CONFIG.footer.note) || "")}</span>
        </div>
      </div>
    `;
  }

  function renderCartShell() {
    const root = document.getElementById("sharedCartRoot");
    if (!root) return;

    const draft = loadCustomerDraft();
    orderMode = draft.mode || "Delivery";

    root.innerHTML = `
      <div class="cart-backdrop" id="cartBackdrop"></div>
      <aside class="cart-drawer" id="cartDrawer" aria-label="Shopping Cart" aria-hidden="true">
        <div class="cart-header">
          <h2>Your Order</h2>
          <button type="button" class="cart-close-btn" id="cartCloseBtn" aria-label="Close cart">&times;</button>
        </div>

        <div class="cart-body" id="cartBody">
          <div class="cart-empty" id="cartEmptyState">
            <p>Your bag is currently empty. Add freshly brewed coffee, bakery treats, or comfort plates to get started.</p>
            <a href="./menu.html" class="btn btn-gold btn-sm">Browse Menu</a>
          </div>

          <div id="cartFilledState" hidden>
            <div class="cart-items" id="cartItemsList"></div>

            <div class="cart-summary-box">
              <div class="summary-line">
                <span>Items</span>
                <span id="cartSummaryItems">0</span>
              </div>
              <div class="summary-line total">
                <span>Total Payable</span>
                <span id="cartSummaryTotal">${formatPrice(0)}</span>
              </div>
            </div>

            <form id="cartCheckoutForm" class="cart-form" novalidate>
              <div class="form-group">
                <label>Order Type</label>
                <div class="order-mode-pills" role="group" aria-label="Order type">
                  <button type="button" class="mode-pill ${orderMode === "Delivery" ? "active" : ""}" data-mode="Delivery">Delivery</button>
                  <button type="button" class="mode-pill ${orderMode === "Pickup" ? "active" : ""}" data-mode="Pickup">Pickup</button>
                  <button type="button" class="mode-pill ${orderMode === "Dine-in" ? "active" : ""}" data-mode="Dine-in">Dine-in</button>
                </div>
              </div>

              <div class="form-group">
                <label for="cartCustomerName">Your Name *</label>
                <input type="text" id="cartCustomerName" placeholder="Enter your full name" value="${escapeHtml(draft.name || "")}" required>
              </div>

              <div class="form-group">
                <label for="cartCustomerPhone">Phone Number *</label>
                <input type="tel" id="cartCustomerPhone" placeholder="e.g. 98765 43210" value="${escapeHtml(draft.phone || "")}" required>
              </div>

              <div class="form-group">
                <label for="cartCustomerAddress" id="cartAddressLabel">Delivery Address (or Dine-in / Pickup note) *</label>
                <textarea id="cartCustomerAddress" rows="2" placeholder="Flat / Street / Landmark or table / pickup time...">${escapeHtml(draft.address || "")}</textarea>
              </div>

              <div class="payment-notice">
                ${escapeHtml(CONFIG.paymentNotice || "Online payment coming soon. Pay on delivery or at the counter.")}
              </div>

              <button type="submit" class="btn btn-gold btn-full">
                Place Order via WhatsApp
              </button>
            </form>
          </div>
        </div>
      </aside>
    `;

    const openBtn = document.getElementById("cartOpenBtn");
    const closeBtn = document.getElementById("cartCloseBtn");
    const backdrop = document.getElementById("cartBackdrop");

    if (openBtn) openBtn.addEventListener("click", openCartDrawer);
    if (closeBtn) closeBtn.addEventListener("click", closeCartDrawer);
    if (backdrop) backdrop.addEventListener("click", closeCartDrawer);

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeCartDrawer();
    });

    root.querySelectorAll(".mode-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        orderMode = btn.dataset.mode;
        root.querySelectorAll(".mode-pill").forEach((b) => b.classList.toggle("active", b === btn));
        updateAddressFieldLabel();
        persistDraftInputs();
      });
    });

    ["cartCustomerName", "cartCustomerPhone", "cartCustomerAddress"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("input", persistDraftInputs);
    });

    const form = document.getElementById("cartCheckoutForm");
    if (form) {
      form.addEventListener("submit", handlePlaceOrder);
    }

    updateAddressFieldLabel();
    updateCartUI();
  }

  function updateAddressFieldLabel() {
    const label = document.getElementById("cartAddressLabel");
    const input = document.getElementById("cartCustomerAddress");
    if (!label || !input) return;

    if (orderMode === "Delivery") {
      label.textContent = "Delivery Address *";
      input.placeholder = "House / Flat No., Street, Landmark...";
    } else if (orderMode === "Pickup") {
      label.textContent = "Pickup Note / Preferred Time (Optional)";
      input.placeholder = "e.g. Will pick up in 20 mins, extra napkins...";
    } else {
      label.textContent = "Table Number or Dine-in Note (Optional)";
      input.placeholder = "e.g. Table 4, arriving at 7:30 PM...";
    }
  }

  function persistDraftInputs() {
    saveCustomerDraft({
      mode: orderMode,
      name: (document.getElementById("cartCustomerName") || {}).value || "",
      phone: (document.getElementById("cartCustomerPhone") || {}).value || "",
      address: (document.getElementById("cartCustomerAddress") || {}).value || ""
    });
  }

  function openCartDrawer() {
    const drawer = document.getElementById("cartDrawer");
    const backdrop = document.getElementById("cartBackdrop");
    if (!drawer || !backdrop) return;
    drawer.classList.add("open");
    backdrop.classList.add("open");
    drawer.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeCartDrawer() {
    const drawer = document.getElementById("cartDrawer");
    const backdrop = document.getElementById("cartBackdrop");
    if (!drawer || !backdrop) return;
    drawer.classList.remove("open");
    backdrop.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function renderCardActionControl(itemId, defaultLabel) {
    const inCart = cart.find((c) => c.id === itemId);
    if (inCart) {
      return `
        <div class="card-qty-control" data-card-control="${escapeHtml(itemId)}">
          <button type="button" class="card-qty-btn" data-card-dec="${escapeHtml(itemId)}" aria-label="Decrease quantity">&minus;</button>
          <span class="card-qty-num">${inCart.qty}</span>
          <button type="button" class="card-qty-btn" data-card-inc="${escapeHtml(itemId)}" aria-label="Increase quantity">+</button>
        </div>
      `;
    }
    return `
      <button
        type="button"
        class="btn btn-gold btn-sm"
        data-add-to-cart="${escapeHtml(itemId)}"
        data-default-label="${escapeHtml(defaultLabel)}">
        ${escapeHtml(defaultLabel)}
      </button>
    `;
  }

  function wireCardActionControls(container) {
    if (!container) return;
    container.querySelectorAll("[data-add-to-cart]").forEach((btn) => {
      btn.addEventListener("click", () => addToCart(btn.dataset.addToCart));
    });
    container.querySelectorAll("[data-card-inc]").forEach((btn) => {
      btn.addEventListener("click", () => changeCartQty(btn.dataset.cardInc, 1));
    });
    container.querySelectorAll("[data-card-dec]").forEach((btn) => {
      btn.addEventListener("click", () => changeCartQty(btn.dataset.cardDec, -1));
    });
  }

  function updateCartUI() {
    const count = getCartCount();
    const subtotal = getCartSubtotal();

    const badge = document.getElementById("cartCount");
    if (badge) {
      const prev = badge.textContent;
      badge.textContent = String(count);
      if (prev !== String(count)) {
        badge.classList.remove("pop");
        void badge.offsetWidth;
        badge.classList.add("pop");
      }
    }

    const mqbCount = document.getElementById("mqbCartCount");
    const mqbTotal = document.getElementById("mqbCartTotal");
    if (mqbCount) mqbCount.textContent = String(count);
    if (mqbTotal) mqbTotal.textContent = formatPrice(subtotal);

    const emptyState = document.getElementById("cartEmptyState");
    const filledState = document.getElementById("cartFilledState");
    const list = document.getElementById("cartItemsList");
    const summaryItems = document.getElementById("cartSummaryItems");
    const summaryTotal = document.getElementById("cartSummaryTotal");

    if (emptyState && filledState) {
      emptyState.hidden = cart.length > 0;
      filledState.hidden = cart.length === 0;
    }

    if (summaryItems) summaryItems.textContent = String(count);
    if (summaryTotal) summaryTotal.textContent = formatPrice(subtotal);

    if (list) {
      list.innerHTML = cart
        .map((entry) => {
          const item = getMenuItemById(entry.id) || entry;
          const lineTotal = (Number(item.price) || 0) * entry.qty;
          return `
            <div class="cart-item" data-cart-id="${escapeHtml(entry.id)}">
              <div class="cart-item-top">
                <div>
                  <div class="cart-item-name">${escapeHtml(item.name)}</div>
                  <div class="cart-item-unit">${formatPrice(item.price)} each</div>
                </div>
                <button type="button" class="cart-remove-btn" data-action="remove" data-id="${escapeHtml(entry.id)}">Remove</button>
              </div>
              <div class="cart-item-bottom">
                <div class="qty-stepper">
                  <button type="button" class="qty-btn" data-action="dec" data-id="${escapeHtml(entry.id)}" aria-label="Decrease quantity">&minus;</button>
                  <span class="qty-val">${entry.qty}</span>
                  <button type="button" class="qty-btn" data-action="inc" data-id="${escapeHtml(entry.id)}" aria-label="Increase quantity">+</button>
                </div>
                <span class="cart-item-total">${formatPrice(lineTotal)}</span>
              </div>
            </div>
          `;
        })
        .join("");

      list.querySelectorAll("[data-action]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.id;
          const action = btn.dataset.action;
          if (action === "inc") changeCartQty(id, 1);
          if (action === "dec") changeCartQty(id, -1);
          if (action === "remove") removeFromCart(id);
        });
      });
    }

    // Sync inline controls on all rendered menu/popular cards
    document.querySelectorAll("[data-card-action-slot]").forEach((slot) => {
      const id = slot.dataset.cardActionSlot;
      const defaultLabel = slot.dataset.defaultLabel || "Add";
      slot.innerHTML = renderCardActionControl(id, defaultLabel);
      wireCardActionControls(slot);
    });
  }

  function handlePlaceOrder(e) {
    e.preventDefault();
    if (!cart.length) {
      showToast("Your cart is empty.");
      return;
    }

    const nameInput = document.getElementById("cartCustomerName");
    const phoneInput = document.getElementById("cartCustomerPhone");
    const addressInput = document.getElementById("cartCustomerAddress");

    const name = (nameInput.value || "").trim();
    const phone = (phoneInput.value || "").trim();
    const address = (addressInput.value || "").trim();

    if (!name) {
      showToast("Please enter your name.");
      nameInput.focus();
      return;
    }
    if (!phone) {
      showToast("Please enter your phone number.");
      phoneInput.focus();
      return;
    }
    if (orderMode === "Delivery" && !address) {
      showToast("Please enter your delivery address.");
      addressInput.focus();
      return;
    }

    const lines = cart.map((entry, idx) => {
      const item = getMenuItemById(entry.id) || entry;
      const lineTotal = (Number(item.price) || 0) * entry.qty;
      return `${idx + 1}. ${item.name} x ${entry.qty} = ${formatPrice(lineTotal)}`;
    });

    const total = formatPrice(getCartSubtotal());
    const message = [
      `*New Website Order — ${CONFIG.cafeName || "Cafe"}*`,
      `Order Type: *${orderMode}*`,
      ``,
      `*Items:*`,
      ...lines,
      ``,
      `*Total: ${total}*`,
      `Payment: Pay on delivery / at counter`,
      ``,
      `*Customer Details:*`,
      `Name: ${name}`,
      `Phone: ${phone}`,
      `${orderMode === "Delivery" ? "Address" : "Note"}: ${address || "N/A"}`
    ].join("\n");

    const url = buildWhatsAppUrl(message);
    window.open(url, "_blank", "noopener,noreferrer");
    showToast("Opening WhatsApp with your order details...");
  }

  // --------------------------------------------------------------------------
  // SHARED MENU CARD BUILDER
  // --------------------------------------------------------------------------
  function buildMenuCardHtml(item, showCategoryBadge, defaultLabel) {
    const dietClass = item.veg === false ? "diet-dot non-veg" : "diet-dot";
    const dietTitle = item.veg === false ? "Non-Vegetarian" : "Vegetarian";

    return `
      <article class="glass-card menu-card reveal">
        <div class="menu-card-top">
          <div class="menu-card-meta">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <span class="${dietClass}" title="${dietTitle}" aria-label="${dietTitle}"></span>
              ${showCategoryBadge ? `<span class="cat-pill">${escapeHtml(item.category)}</span>` : ""}
              ${item.tag ? `<span class="tag-pill">${escapeHtml(item.tag)}</span>` : ""}
            </div>
          </div>
          <h3 class="menu-card-title">${escapeHtml(item.name)}</h3>
          <p class="menu-card-desc">${escapeHtml(item.description)}</p>
        </div>

        <div class="menu-card-foot">
          <span class="price-tag">${formatPrice(item.price)}</span>
          <div data-card-action-slot="${escapeHtml(item.id)}" data-default-label="${escapeHtml(defaultLabel)}">
            ${renderCardActionControl(item.id, defaultLabel)}
          </div>
        </div>
      </article>
    `;
  }

  // --------------------------------------------------------------------------
  // PAGE 1: HOME
  // --------------------------------------------------------------------------
  function initHomePage() {
    const heroBadge = document.getElementById("heroBadge");
    const heroTagline = document.getElementById("heroTagline");
    const heroIntro = document.getElementById("heroIntro");
    const zomatoBtn = document.getElementById("heroZomatoBtn");
    const swiggyBtn = document.getElementById("heroSwiggyBtn");
    const callBtn = document.getElementById("heroCallBtn");

    if (heroBadge) heroBadge.textContent = CONFIG.heroBadge || "";
    if (heroTagline) heroTagline.textContent = CONFIG.tagline || "";
    if (heroIntro) heroIntro.textContent = CONFIG.heroIntro || "";
    if (zomatoBtn) zomatoBtn.href = CONFIG.zomatoUrl || "#";
    if (swiggyBtn) swiggyBtn.href = CONFIG.swiggyUrl || "#";
    if (callBtn) callBtn.href = `tel:${CONFIG.phoneTel || ""}`;

    const statsGrid = document.getElementById("heroStatsGrid");
    if (statsGrid) {
      statsGrid.innerHTML = (CONFIG.heroStats || [])
        .map(
          (stat) => `
          <div class="glass-card stat-card reveal">
            <span class="stat-value">${escapeHtml(stat.value)}</span>
            <span class="stat-label">${escapeHtml(stat.label)}</span>
            <span class="stat-detail">${escapeHtml(stat.detail || "")}</span>
          </div>
        `
        )
        .join("");
    }

    const popularGrid = document.getElementById("popularPicksGrid");
    if (popularGrid) {
      const categories = CONFIG.menuCategories || [];
      const picks = categories
        .map((cat) => {
          const catItems = (CONFIG.menu || []).filter((m) => m.category === cat);
          return catItems.find((m) => m.popular) || catItems[0];
        })
        .filter(Boolean);

      popularGrid.innerHTML = picks.map((item) => buildMenuCardHtml(item, true, "Add to Cart")).join("");
      wireCardActionControls(popularGrid);
    }

    const howGrid = document.getElementById("howItWorksGrid");
    if (howGrid) {
      howGrid.innerHTML = (CONFIG.howItWorks || [])
        .map(
          (step) => `
          <div class="glass-card step-card reveal">
            <div class="step-num">${escapeHtml(step.step)}</div>
            <h3>${escapeHtml(step.title)}</h3>
            <p>${escapeHtml(step.description)}</p>
          </div>
        `
        )
        .join("");
    }

    const offersGrid = document.getElementById("offersGrid");
    if (offersGrid) {
      offersGrid.innerHTML = (CONFIG.offers || [])
        .map(
          (offer) => `
          <article class="glass-card offer-card reveal">
            <div>
              <span class="offer-badge">${escapeHtml(offer.badge)}</span>
              <h3>${escapeHtml(offer.title)}</h3>
              <p>${escapeHtml(offer.description)}</p>
            </div>
            <div class="offer-foot">
              <span class="offer-highlight">${escapeHtml(offer.highlight)}</span>
              <a href="${escapeHtml(offer.ctaHref || "./menu.html")}" class="btn btn-outline btn-sm">${escapeHtml(offer.ctaLabel || "Order Now")}</a>
            </div>
          </article>
        `
        )
        .join("");
    }

    const whyGrid = document.getElementById("whyLoveGrid");
    if (whyGrid) {
      whyGrid.innerHTML = (CONFIG.whyGuestsLoveUs || [])
        .map(
          (feat) => `
          <div class="glass-card feature-card reveal">
            <div class="feature-icon-box">${getFeatureSvg(feat.icon)}</div>
            <h3>${escapeHtml(feat.title)}</h3>
            <p>${escapeHtml(feat.description)}</p>
          </div>
        `
        )
        .join("");
    }

    const reviewsGrid = document.getElementById("homeReviewsGrid");
    if (reviewsGrid) {
      const homeReviews = (CONFIG.reviews || []).slice(0, 3);
      reviewsGrid.innerHTML = homeReviews.map(buildReviewCardHtml).join("");
    }

    const catering = CONFIG.catering || {};
    const cBadge = document.getElementById("cateringBadge");
    const cTitle = document.getElementById("cateringTitle");
    const cDesc = document.getElementById("cateringDesc");
    const cWa = document.getElementById("cateringWhatsappBtn");
    const cCall = document.getElementById("cateringCallBtn");
    const cPhone = document.getElementById("cateringPhoneLabel");

    if (cBadge) cBadge.textContent = catering.badge || "";
    if (cTitle) cTitle.textContent = catering.title || "";
    if (cDesc) cDesc.textContent = catering.description || "";
    if (cWa) cWa.href = buildWhatsAppUrl(catering.whatsappPrefill || "Hi! I'd like to enquire about catering.");
    if (cCall) cCall.href = `tel:${CONFIG.phoneTel || ""}`;
    if (cPhone) cPhone.textContent = CONFIG.phoneDisplay || "";
  }

  function buildReviewCardHtml(rev) {
    return `
      <article class="glass-card review-card reveal">
        <div>
          <div class="review-stars" aria-label="${Number(rev.rating) || 5} out of 5 stars">${renderStars(rev.rating)}</div>
          <p class="review-text">"${escapeHtml(rev.text)}"</p>
        </div>
        <div class="review-author">
          <div>
            <strong>${escapeHtml(rev.name)}</strong>
            <span>${escapeHtml(rev.role || "Verified Guest")}</span>
          </div>
          <span>${escapeHtml(rev.date || "")}</span>
        </div>
      </article>
    `;
  }

  // --------------------------------------------------------------------------
  // PAGE 2: MENU & ORDER
  // --------------------------------------------------------------------------
  function initMenuPage() {
    const zomatoBtn = document.getElementById("menuZomatoBtn");
    const swiggyBtn = document.getElementById("menuSwiggyBtn");
    const websiteBtn = document.getElementById("orderFromWebsiteBtn");
    const tabsWrap = document.getElementById("categoryTabs");
    const searchInput = document.getElementById("menuSearchInput");

    if (zomatoBtn) zomatoBtn.href = CONFIG.zomatoUrl || "#";
    if (swiggyBtn) swiggyBtn.href = CONFIG.swiggyUrl || "#";

    if (websiteBtn) {
      websiteBtn.addEventListener("click", () => {
        const catalog = document.getElementById("menuCatalogSection");
        if (catalog) catalog.scrollIntoView({ behavior: "smooth" });
        if (cart.length > 0) {
          openCartDrawer();
        } else {
          showToast("Add items below, then open Cart to send your order via WhatsApp.");
        }
      });
    }

    const categories = ["All", ...(CONFIG.menuCategories || [])];
    const params = new URLSearchParams(window.location.search);
    const paramCat = params.get("category");
    let activeCategory = categories.includes(paramCat) ? paramCat : categories[1] || "All";
    let searchQuery = "";

    function renderTabs() {
      if (!tabsWrap) return;
      tabsWrap.innerHTML = categories
        .map((cat) => {
          const isActive = cat === activeCategory;
          return `
            <button
              type="button"
              role="tab"
              aria-selected="${isActive}"
              class="tab-btn ${isActive ? "active" : ""}"
              data-category="${escapeHtml(cat)}">
              ${escapeHtml(cat)}
            </button>
          `;
        })
        .join("");

      tabsWrap.querySelectorAll(".tab-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeCategory = btn.dataset.category;
          renderTabs();
          renderMenuGrid();
        });
      });
    }

    function renderMenuGrid() {
      const grid = document.getElementById("menuItemsGrid");
      const status = document.getElementById("menuStatusRow");
      if (!grid) return;

      const q = searchQuery.trim().toLowerCase();
      const filtered = (CONFIG.menu || []).filter((item) => {
        const matchCat = activeCategory === "All" || item.category === activeCategory;
        const matchSearch =
          !q ||
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q);
        return matchCat && matchSearch;
      });

      if (status) {
        status.textContent = `Showing ${filtered.length} ${filtered.length === 1 ? "item" : "items"} in ${activeCategory}${q ? ` matching "${searchQuery}"` : ""}`;
      }

      if (!filtered.length) {
        grid.innerHTML = `
          <div class="glass-panel empty-state">
            <p>No menu items matched your search. Try clearing the search or choosing another category.</p>
          </div>
        `;
        return;
      }

      grid.innerHTML = filtered
        .map((item) => buildMenuCardHtml(item, activeCategory === "All", "Add"))
        .join("");
      wireCardActionControls(grid);
      observeReveals();
    }

    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        searchQuery = e.target.value;
        renderMenuGrid();
      });
    }

    renderTabs();
    renderMenuGrid();
  }

  // --------------------------------------------------------------------------
  // PAGE 3: ABOUT & CONTACT
  // --------------------------------------------------------------------------
  function initContactPage() {
    const about = CONFIG.about || {};
    const aboutBadge = document.getElementById("aboutBadge");
    const aboutHeadline = document.getElementById("aboutHeadline");
    const aboutParas = document.getElementById("aboutParagraphs");
    const aboutHighlights = document.getElementById("aboutHighlights");

    if (aboutBadge) aboutBadge.textContent = about.badge || "";
    if (aboutHeadline) aboutHeadline.textContent = about.headline || "";
    if (aboutParas) {
      aboutParas.innerHTML = (about.paragraphs || [])
        .map((p) => `<p>${escapeHtml(p)}</p>`)
        .join("");
    }
    if (aboutHighlights) {
      aboutHighlights.innerHTML = (about.highlights || [])
        .map((h) => `<li>${escapeHtml(h)}</li>`)
        .join("");
    }

    const storyGrid = document.getElementById("storyStatsGrid");
    if (storyGrid) {
      storyGrid.innerHTML = (CONFIG.storyStats || [])
        .map(
          (st) => `
          <div class="story-stat-box">
            <div class="stat-value">${escapeHtml(st.value)}</div>
            <div class="stat-label">${escapeHtml(st.label)}</div>
          </div>
        `
        )
        .join("");
    }

    const allReviewsGrid = document.getElementById("allReviewsGrid");
    if (allReviewsGrid) {
      allReviewsGrid.innerHTML = (CONFIG.reviews || []).map(buildReviewCardHtml).join("");
    }

    const faqList = document.getElementById("faqList");
    if (faqList) {
      faqList.innerHTML = (CONFIG.faqs || [])
        .map(
          (faq, idx) => `
          <div class="faq-item reveal" data-faq-index="${idx}">
            <button type="button" class="faq-question" aria-expanded="false">
              <span>${escapeHtml(faq.question)}</span>
              <span class="faq-icon" aria-hidden="true">+</span>
            </button>
            <div class="faq-answer">
              <div class="faq-answer-inner">${escapeHtml(faq.answer)}</div>
            </div>
          </div>
        `
        )
        .join("");

      faqList.querySelectorAll(".faq-question").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = btn.closest(".faq-item");
          const answer = item.querySelector(".faq-answer");
          const isOpen = item.classList.contains("open");

          faqList.querySelectorAll(".faq-item.open").forEach((other) => {
            if (other !== item) {
              other.classList.remove("open");
              other.querySelector(".faq-question").setAttribute("aria-expanded", "false");
              other.querySelector(".faq-answer").style.maxHeight = null;
            }
          });

          item.classList.toggle("open", !isOpen);
          btn.setAttribute("aria-expanded", String(!isOpen));
          answer.style.maxHeight = !isOpen ? `${answer.scrollHeight}px` : null;
        });
      });
    }

    const addrEl = document.getElementById("contactAddress");
    const landEl = document.getElementById("contactLandmark");
    const dirBtn = document.getElementById("directionsBtn");
    const callBtn = document.getElementById("contactCallBtn");
    const phoneLabel = document.getElementById("contactPhoneLabel");
    const waBtn = document.getElementById("contactWhatsappBtn");
    const hoursList = document.getElementById("openingHoursList");

    if (addrEl) addrEl.textContent = CONFIG.address || "";
    if (landEl) landEl.textContent = CONFIG.landmark || "";
    if (dirBtn) dirBtn.href = buildMapsDirectionsUrl(CONFIG.mapQuery);
    if (callBtn) callBtn.href = `tel:${CONFIG.phoneTel || ""}`;
    if (phoneLabel) phoneLabel.textContent = CONFIG.phoneDisplay || "";
    if (waBtn) {
      waBtn.href = buildWhatsAppUrl(`Hi ${CONFIG.cafeName || ""}! I have a quick question.`);
    }

    if (hoursList) {
      hoursList.innerHTML = (CONFIG.openingHours || [])
        .map((h) => `<li><span>${escapeHtml(h.day)}</span><span>${escapeHtml(h.time)}</span></li>`)
        .join("");
    }

    const mapIframe = document.getElementById("googleMapIframe");
    const mapSub = document.getElementById("mapSubtitle");
    const mapExtBtn = document.getElementById("mapOpenExternalBtn");
    if (mapIframe) mapIframe.src = buildMapsEmbedUrl(CONFIG.mapQuery);
    if (mapSub) mapSub.textContent = CONFIG.address || "";
    if (mapExtBtn) mapExtBtn.href = buildMapsDirectionsUrl(CONFIG.mapQuery);

    const bookingForm = document.getElementById("bookingForm");
    if (bookingForm) {
      bookingForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = (document.getElementById("bookingName").value || "").trim();
        const phone = (document.getElementById("bookingPhone").value || "").trim();
        const guests = document.getElementById("bookingGuests").value || "2 Guests";
        const datetime = document.getElementById("bookingDateTime").value || "Flexible";
        const message = (document.getElementById("bookingMessage").value || "").trim();

        if (!name) {
          showToast("Please enter your name.");
          document.getElementById("bookingName").focus();
          return;
        }
        if (!phone) {
          showToast("Please enter your phone number.");
          document.getElementById("bookingPhone").focus();
          return;
        }

        const formattedDate = datetime !== "Flexible" ? datetime.replace("T", " at ") : "Flexible";
        const waText = [
          `*Table Booking / Enquiry — ${CONFIG.cafeName || "Cafe"}*`,
          `Name: ${name}`,
          `Phone: ${phone}`,
          `Guests: ${guests}`,
          `Date & Time: ${formattedDate}`,
          `Notes: ${message || "None"}`
        ].join("\n");

        window.open(buildWhatsAppUrl(waText), "_blank", "noopener,noreferrer");
        showToast("Opening WhatsApp with your booking enquiry...");
      });
    }
  }

  // --------------------------------------------------------------------------
  // SCROLL REVEAL OBSERVER + STAGGERED STAT COUNT-UP
  // --------------------------------------------------------------------------
  let revealObserver = null;

  function animateStatCounter(el) {
    if (!el || el.dataset.counted) return;
    el.dataset.counted = "1";
    const original = el.textContent.trim();
    const match = original.match(/^([^\d]*)([\d,]+(?:\.\d+)?)(.*)$/);
    if (!match) return;

    const prefix = match[1];
    const numStr = match[2];
    const suffix = match[3];
    const targetVal = parseFloat(numStr.replace(/,/g, ""));
    if (!isFinite(targetVal) || targetVal <= 0) return;

    const hasDecimal = numStr.includes(".");
    const decimals = hasDecimal ? numStr.split(".")[1].length : 0;
    const useCommas = numStr.includes(",");
    const duration = 850;
    const start = performance.now();

    function tick(now) {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const current = targetVal * eased;
      let formatted = hasDecimal ? current.toFixed(decimals) : String(Math.round(current));
      if (useCommas) {
        formatted = Number(formatted).toLocaleString("en-IN");
      }
      el.textContent = `${prefix}${formatted}${suffix}`;
      if (p < 1) {
        requestAnimationFrame(tick);
      } else {
        el.textContent = original;
      }
    }

    requestAnimationFrame(tick);
  }

  function observeReveals() {
    const items = document.querySelectorAll(".reveal:not(.is-visible)");
    if (!items.length) return;

    // Assign clean stagger index within parent grids
    items.forEach((el) => {
      if (el.parentElement) {
        const siblings = Array.from(el.parentElement.children).filter((c) =>
          c.classList.contains("reveal")
        );
        const idx = siblings.indexOf(el);
        if (idx >= 0) el.style.setProperty("--stagger", String(idx % 6));
      }
    });

    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              entry.target.querySelectorAll(".stat-value").forEach(animateStatCounter);
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.06, rootMargin: "0px 0px -24px 0px" }
      );
    }

    items.forEach((el) => revealObserver.observe(el));
  }

  // --------------------------------------------------------------------------
  // SMOOTH 60FPS 3D CAFE SCENE (Three.js r128)
  // - Uses lightweight MeshPhongMaterial + InstancedMesh + low DPR for
  //   silky performance on mobile phones and low-end laptops
  // - Teapot/flask is live and clearly visible on both mobile and desktop,
  //   pouring into the cup and smoothly transitioning to a top-of-cup view
  // --------------------------------------------------------------------------
  function initThreeBackground() {
    const canvas = document.getElementById("bg-canvas");
    if (!canvas || typeof THREE === "undefined") return;

    try {
      const isMobile = window.innerWidth <= 768;
      const isCoarse =
        window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
      const maxDpr = isMobile || isCoarse ? 1 : 1.5;

      const latheSegs = isMobile ? 28 : 44;
      const torusTubular = isMobile ? 22 : 34;
      const steamCount = isMobile ? 14 : 22;
      const beanCount = isMobile ? 12 : 20;
      const emberCount = isMobile ? 28 : 50;
      const streamBeadCount = isMobile ? 22 : 30;
      const splashCount = isMobile ? 8 : 12;

      const scene = new THREE.Scene();
      const baseBgColor = new THREE.Color(0x0e0a08);
      const midBgColor = new THREE.Color(0x150d08);
      scene.background = baseBgColor.clone();
      scene.fog = new THREE.FogExp2(0x0e0a08, 0.036);

      const camera = new THREE.PerspectiveCamera(
        isMobile ? 48 : 42,
        window.innerWidth / window.innerHeight,
        0.1,
        90
      );
      camera.position.set(0, 1.35, isMobile ? 12.2 : 10.6);

      const renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        antialias: !isMobile,
        powerPreference: "high-performance"
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
      renderer.setSize(window.innerWidth, window.innerHeight);

      function smoothstep(edge0, edge1, x) {
        const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
        return t * t * (3 - 2 * t);
      }

      function createGlowTexture(stops) {
        const c = document.createElement("canvas");
        c.width = 64;
        c.height = 64;
        const ctx = c.getContext("2d");
        const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
        stops.forEach(([pos, col]) => grad.addColorStop(pos, col));
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 64, 64);
        return new THREE.CanvasTexture(c);
      }

      function createLatteArtTexture() {
        const c = document.createElement("canvas");
        c.width = 256;
        c.height = 256;
        const ctx = c.getContext("2d");
        ctx.scale(0.5, 0.5);

        const base = ctx.createRadialGradient(256, 256, 18, 256, 256, 256);
        base.addColorStop(0, "#8c5027");
        base.addColorStop(0.55, "#5e3115");
        base.addColorStop(0.88, "#341708");
        base.addColorStop(1, "#1e0c04");
        ctx.fillStyle = base;
        ctx.fillRect(0, 0, 512, 512);

        ctx.save();
        ctx.translate(256, 256);
        for (let i = 0; i < 6; i++) {
          const y = -80 + i * 34;
          const w = 135 - Math.abs(i - 2.2) * 28;
          ctx.fillStyle = "rgba(248, 226, 192, 0.76)";
          ctx.beginPath();
          ctx.ellipse(-w * 0.34, y, w * 0.42, 16, -0.32, 0, Math.PI * 2);
          ctx.ellipse(w * 0.34, y, w * 0.42, 16, 0.32, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.strokeStyle = "rgba(255, 244, 224, 0.9)";
        ctx.lineWidth = 8;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(0, -130);
        ctx.lineTo(0, 120);
        ctx.stroke();

        ctx.fillStyle = "rgba(255, 240, 214, 0.9)";
        ctx.beginPath();
        ctx.arc(0, -110, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        return new THREE.CanvasTexture(c);
      }

      const steamTexture = createGlowTexture([
        [0, "rgba(255, 244, 226, 0.42)"],
        [0.45, "rgba(245, 220, 185, 0.14)"],
        [1, "rgba(0, 0, 0, 0)"]
      ]);

      const emberTexture = createGlowTexture([
        [0, "rgba(255, 234, 178, 1)"],
        [0.35, "rgba(232, 158, 68, 0.55)"],
        [1, "rgba(0, 0, 0, 0)"]
      ]);

      const latteTexture = createLatteArtTexture();

      // Lightweight 3-Light Rig (fast on mobile & Intel GPUs)
      scene.add(new THREE.AmbientLight(0xffe2ba, 0.78));

      const keyLight = new THREE.DirectionalLight(0xf6cf92, 1.35);
      keyLight.position.set(5, 8, 6);
      scene.add(keyLight);

      const warmFill = new THREE.PointLight(0xd97a32, 1.05, 26);
      warmFill.position.set(-5, 1, 5);
      scene.add(warmFill);

      const worldGroup = new THREE.Group();
      scene.add(worldGroup);

      const cupRig = new THREE.Group();
      cupRig.scale.setScalar(isMobile ? 0.78 : 1.0);
      scene.add(cupRig);

      // --- 1. COFFEE CUP, SAUCER, SPOON & LATTE ART TOP ---
      const cupGroup = new THREE.Group();
      cupGroup.scale.setScalar(1.06);
      cupRig.add(cupGroup);

      const porcelainMat = new THREE.MeshPhongMaterial({
        color: 0x20150f,
        specular: 0x6b4b32,
        shininess: 48,
        side: THREE.DoubleSide
      });

      const goldMat = new THREE.MeshPhongMaterial({
        color: 0xe6af5e,
        specular: 0xfff0cc,
        shininess: 95
      });

      const coffeeSurfaceMat = new THREE.MeshPhongMaterial({
        map: latteTexture,
        specular: 0x5c381f,
        shininess: 26
      });

      const cupPoints = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.78, 0.0),
        new THREE.Vector2(0.88, 0.1),
        new THREE.Vector2(1.12, 0.72),
        new THREE.Vector2(1.25, 1.58),
        new THREE.Vector2(1.29, 1.78),
        new THREE.Vector2(1.21, 1.79),
        new THREE.Vector2(1.14, 1.56),
        new THREE.Vector2(0.99, 0.72),
        new THREE.Vector2(0.72, 0.18),
        new THREE.Vector2(0.0, 0.18)
      ];
      cupGroup.add(new THREE.Mesh(new THREE.LatheGeometry(cupPoints, latheSegs), porcelainMat));

      const cupRim = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.025, 10, latheSegs), goldMat);
      cupRim.rotation.x = Math.PI / 2;
      cupRim.position.y = 1.78;
      cupGroup.add(cupRim);

      const handleCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(1.2, 1.5, 0),
        new THREE.Vector3(1.68, 1.44, 0),
        new THREE.Vector3(1.82, 0.98, 0),
        new THREE.Vector3(1.54, 0.56, 0),
        new THREE.Vector3(1.04, 0.5, 0)
      ]);
      cupGroup.add(
        new THREE.Mesh(new THREE.TubeGeometry(handleCurve, 18, 0.09, 10, false), porcelainMat)
      );

      // Coffee Liquid Surface
      const coffeeLiquidGroup = new THREE.Group();
      coffeeLiquidGroup.position.y = 1.24;
      cupGroup.add(coffeeLiquidGroup);

      const coffeeSurface = new THREE.Mesh(new THREE.CircleGeometry(1.12, latheSegs), coffeeSurfaceMat);
      coffeeSurface.rotation.x = -Math.PI / 2;
      coffeeLiquidGroup.add(coffeeSurface);

      // Concentric Crema Ripple Rings
      const rippleRings = [];
      const rippleGeo = new THREE.RingGeometry(0.08, 0.13, 28);
      for (let i = 0; i < 3; i++) {
        const rMat = new THREE.MeshBasicMaterial({
          color: 0xf6d59f,
          transparent: true,
          opacity: 0,
          side: THREE.DoubleSide
        });
        const rMesh = new THREE.Mesh(rippleGeo, rMat);
        rMesh.rotation.x = -Math.PI / 2;
        rMesh.position.y = 0.012;
        coffeeLiquidGroup.add(rMesh);
        rippleRings.push({ mesh: rMesh, mat: rMat, phase: i / 3 });
      }

      // Swirling Golden Crema Vortex Particles on Top
      const vortexCount = isMobile ? 28 : 48;
      const vortexPositions = new Float32Array(vortexCount * 3);
      const vortexData = [];
      for (let i = 0; i < vortexCount; i++) {
        const r = 0.08 + Math.random() * 0.95;
        const a = Math.random() * Math.PI * 2;
        vortexPositions[i * 3] = Math.cos(a) * r;
        vortexPositions[i * 3 + 1] = 0.025;
        vortexPositions[i * 3 + 2] = Math.sin(a) * r;
        vortexData.push({ r, a, speed: 0.65 + (1 - r) * 1.1 });
      }
      const vortexGeo = new THREE.BufferGeometry();
      vortexGeo.setAttribute("position", new THREE.BufferAttribute(vortexPositions, 3));
      const vortexMat = new THREE.PointsMaterial({
        size: 0.085,
        map: emberTexture,
        color: 0xf7d396,
        transparent: true,
        opacity: 0.42,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      coffeeLiquidGroup.add(new THREE.Points(vortexGeo, vortexMat));

      // Saucer & Golden Spoon
      const saucerPoints = [
        new THREE.Vector2(0.0, -0.14),
        new THREE.Vector2(0.98, -0.14),
        new THREE.Vector2(1.74, -0.02),
        new THREE.Vector2(2.0, 0.11),
        new THREE.Vector2(1.96, 0.15),
        new THREE.Vector2(1.66, 0.03),
        new THREE.Vector2(0.94, -0.07),
        new THREE.Vector2(0.0, -0.07)
      ];
      cupGroup.add(new THREE.Mesh(new THREE.LatheGeometry(saucerPoints, latheSegs), porcelainMat));

      const saucerGoldRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.97, 0.018, 8, latheSegs),
        goldMat
      );
      saucerGoldRing.rotation.x = Math.PI / 2;
      saucerGoldRing.position.y = 0.13;
      cupGroup.add(saucerGoldRing);

      const spoonGroup = new THREE.Group();
      const spoonHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.032, 1.35, 8), goldMat);
      spoonHandle.rotation.z = Math.PI / 2;
      spoonHandle.position.set(0.35, 0, 0);
      const spoonBowl = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), goldMat);
      spoonBowl.scale.set(1.35, 0.35, 0.85);
      spoonBowl.position.set(-0.36, -0.01, 0);
      spoonGroup.add(spoonHandle, spoonBowl);
      spoonGroup.position.set(-0.2, 0.06, 1.42);
      spoonGroup.rotation.y = 0.25;
      spoonGroup.rotation.z = -0.06;
      cupGroup.add(spoonGroup);

      // --- 2. ARTISANAL TEAPOT / POURING COFFEE FLASK (ALWAYS VISIBLE!) ---
      const flaskGroup = new THREE.Group();
      cupRig.add(flaskGroup);

      const teapotBodyMat = new THREE.MeshPhongMaterial({
        color: 0x3b2214,
        emissive: 0x1a0b04,
        specular: 0xf4c882,
        shininess: 78
      });

      const teapotBandMat = new THREE.MeshPhongMaterial({
        color: 0x613214,
        emissive: 0x2c1104,
        specular: 0xffe0aa,
        shininess: 90
      });

      // Rounded Teapot / Kettle Belly Silhouette
      const flaskPoints = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.62, 0.0),
        new THREE.Vector2(0.84, 0.28),
        new THREE.Vector2(0.88, 0.62),
        new THREE.Vector2(0.72, 1.05),
        new THREE.Vector2(0.5, 1.38),
        new THREE.Vector2(0.44, 1.54),
        new THREE.Vector2(0.49, 1.6),
        new THREE.Vector2(0.38, 1.64),
        new THREE.Vector2(0.0, 1.68)
      ];
      flaskGroup.add(new THREE.Mesh(new THREE.LatheGeometry(flaskPoints, 28), teapotBodyMat));

      const flaskBand = new THREE.Mesh(
        new THREE.CylinderGeometry(0.83, 0.87, 0.26, 24),
        teapotBandMat
      );
      flaskBand.position.y = 0.56;
      flaskGroup.add(flaskBand);

      const flaskCollar = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.028, 8, 24), goldMat);
      flaskCollar.rotation.x = Math.PI / 2;
      flaskCollar.position.y = 1.56;
      flaskGroup.add(flaskCollar);

      const flaskKnob = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), goldMat);
      flaskKnob.position.y = 1.76;
      flaskGroup.add(flaskKnob);

      // Curved Teapot Spout extending left
      const spoutCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.76, 0.42, 0),
        new THREE.Vector3(-1.14, 0.64, 0),
        new THREE.Vector3(-1.24, 1.24, 0),
        new THREE.Vector3(-1.46, 1.52, 0)
      ]);
      flaskGroup.add(
        new THREE.Mesh(new THREE.TubeGeometry(spoutCurve, 16, 0.075, 10, false), teapotBodyMat)
      );

      const spoutTipRing = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.018, 6, 16), goldMat);
      spoutTipRing.position.set(-1.46, 1.52, 0);
      spoutTipRing.rotation.z = Math.PI * 0.35;
      flaskGroup.add(spoutTipRing);

      // Ergonomic Gold Teapot Handle on right
      const flaskHandleCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.48, 1.38, 0),
        new THREE.Vector3(1.12, 1.34, 0),
        new THREE.Vector3(1.18, 0.78, 0),
        new THREE.Vector3(0.78, 0.34, 0)
      ]);
      flaskGroup.add(
        new THREE.Mesh(new THREE.TubeGeometry(flaskHandleCurve, 16, 0.06, 8, false), goldMat)
      );

      // --- 3. LIVE POURING STREAM & SPLASH DROPLETS (InstancedMesh) ---
      const streamMat = new THREE.MeshPhongMaterial({
        color: 0x6b3212,
        emissive: 0x7d3b12,
        specular: 0xffd79e,
        shininess: 85
      });

      const streamInstanced = new THREE.InstancedMesh(
        new THREE.SphereGeometry(0.056, 8, 6),
        streamMat,
        streamBeadCount
      );
      cupRig.add(streamInstanced);

      const splashInstanced = new THREE.InstancedMesh(
        new THREE.SphereGeometry(0.028, 6, 6),
        streamMat,
        splashCount
      );
      cupRig.add(splashInstanced);

      const splashDrops = [];
      for (let i = 0; i < splashCount; i++) {
        splashDrops.push({
          progress: Math.random(),
          speed: 1.45 + Math.random() * 1.1,
          angle: (i / splashCount) * Math.PI * 2 + Math.random() * 0.4,
          dist: 0.16 + Math.random() * 0.28,
          height: 0.14 + Math.random() * 0.24
        });
      }

      // Subtle Golden Halo Ring
      const haloRing1 = new THREE.Mesh(
        new THREE.TorusGeometry(3.4, 0.012, 6, 48),
        new THREE.MeshBasicMaterial({ color: 0xe0a85c, transparent: true, opacity: 0.18 })
      );
      haloRing1.rotation.x = 1.15;
      haloRing1.rotation.y = 0.35;
      cupGroup.add(haloRing1);

      // --- 4. RISING SILKY STEAM PARTICLES ---
      const steamParticles = [];
      const steamGroup = new THREE.Group();
      steamGroup.position.set(0, 1.5, 0);
      cupGroup.add(steamGroup);

      for (let i = 0; i < steamCount; i++) {
        const mat = new THREE.SpriteMaterial({
          map: steamTexture,
          color: 0xfae9cf,
          transparent: true,
          opacity: 0,
          depthWrite: false
        });
        const sprite = new THREE.Sprite(mat);
        const progress = Math.random();
        const baseScale = 0.65 + Math.random() * 0.85;
        sprite.scale.set(baseScale, baseScale, 1);
        steamGroup.add(sprite);

        steamParticles.push({
          sprite,
          progress,
          speed: 0.17 + Math.random() * 0.14,
          swirlOffset: Math.random() * Math.PI * 2,
          swirlRadius: 0.16 + Math.random() * 0.3,
          baseScale
        });
      }

      // --- 5. FLOATING DONUTS ---
      const floatingDonuts = [];
      const doughMat = new THREE.MeshPhongMaterial({
        color: 0xc88a4a,
        specular: 0x5c3a1a,
        shininess: 22
      });
      const glazeMatDark = new THREE.MeshPhongMaterial({
        color: 0x2d160c,
        specular: 0xf4c786,
        shininess: 72
      });
      const glazeMatCaramel = new THREE.MeshPhongMaterial({
        color: 0xd99648,
        specular: 0xffe4b8,
        shininess: 68
      });
      const sharedSprinkleMats = [
        new THREE.MeshBasicMaterial({ color: 0xf6d59f }),
        new THREE.MeshBasicMaterial({ color: 0xfff5e4 }),
        new THREE.MeshBasicMaterial({ color: 0xb87432 })
      ];
      const sprinkleGeo = new THREE.BoxGeometry(0.09, 0.03, 0.03);
      const donutDoughGeo = new THREE.TorusGeometry(0.68, 0.29, 12, torusTubular);
      const donutIcingGeo = new THREE.TorusGeometry(0.68, 0.265, 10, torusTubular);

      const allDonutConfigs = [
        { pos: [-4.2, 2.2, -2.6], scale: 0.68, glaze: glazeMatDark },
        { pos: [-5.2, -2.4, -4.0], scale: 0.56, glaze: glazeMatCaramel },
        { pos: [5.0, -2.8, -3.4], scale: 0.62, glaze: glazeMatDark },
        { pos: [0.2, 4.0, -5.0], scale: 0.52, glaze: glazeMatCaramel }
      ];
      const donutConfigs = isMobile ? allDonutConfigs.slice(0, 2) : allDonutConfigs;

      donutConfigs.forEach((cfg, idx) => {
        const donut = new THREE.Group();
        const dough = new THREE.Mesh(donutDoughGeo, doughMat);
        const icing = new THREE.Mesh(donutIcingGeo, cfg.glaze);
        icing.position.z = 0.055;
        donut.add(dough, icing);

        for (let s = 0; s < 10; s++) {
          const ang = (s / 10) * Math.PI * 2;
          const rad = 0.65;
          const spr = new THREE.Mesh(sprinkleGeo, sharedSprinkleMats[s % sharedSprinkleMats.length]);
          spr.position.set(Math.cos(ang) * rad, Math.sin(ang) * rad, 0.31);
          spr.rotation.z = ang;
          donut.add(spr);
        }

        donut.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
        donut.scale.setScalar(cfg.scale);
        donut.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
        worldGroup.add(donut);

        floatingDonuts.push({
          mesh: donut,
          baseY: cfg.pos[1],
          floatSpeed: 0.5 + idx * 0.12,
          floatAmp: 0.28 + idx * 0.05,
          rotSpeedX: 0.22 + idx * 0.05,
          rotSpeedY: 0.3 + idx * 0.04,
          phase: idx * 1.5
        });
      });

      // --- 6. INSTANCED COFFEE BEANS ---
      const beanMat = new THREE.MeshPhongMaterial({
        color: 0x422312,
        specular: 0xa66a3c,
        shininess: 35
      });
      const beanGeo = new THREE.SphereGeometry(0.24, 10, 8);
      beanGeo.scale(1, 0.6, 1.42);
      const beanInstanced = new THREE.InstancedMesh(beanGeo, beanMat, beanCount);
      worldGroup.add(beanInstanced);

      const beanData = [];
      for (let i = 0; i < beanCount; i++) {
        beanData.push({
          x: (Math.random() - 0.5) * (isMobile ? 9 : 15),
          baseY: (Math.random() - 0.5) * 12,
          z: -1.5 - Math.random() * 7.5,
          scale: 0.58 + Math.random() * 0.68,
          rx: Math.random() * Math.PI,
          ry: Math.random() * Math.PI,
          rz: Math.random() * Math.PI,
          rotX: (Math.random() - 0.5) * 0.7,
          rotY: (Math.random() - 0.5) * 0.8,
          floatSpeed: 0.45 + Math.random() * 0.55,
          floatAmp: 0.22 + Math.random() * 0.25,
          phase: Math.random() * Math.PI * 2
        });
      }

      // --- 7. TWINKLING EMBER SPARKS ---
      const emberPositions = new Float32Array(emberCount * 3);
      const emberSpeeds = [];

      for (let i = 0; i < emberCount; i++) {
        emberPositions[i * 3] = (Math.random() - 0.5) * (isMobile ? 10 : 18);
        emberPositions[i * 3 + 1] = (Math.random() - 0.5) * 12;
        emberPositions[i * 3 + 2] = (Math.random() - 0.5) * 9 - 1;
        emberSpeeds.push({
          vy: 0.28 + Math.random() * 0.5,
          drift: (Math.random() - 0.5) * 0.28,
          phase: Math.random() * Math.PI * 2
        });
      }

      const emberGeo = new THREE.BufferGeometry();
      emberGeo.setAttribute("position", new THREE.BufferAttribute(emberPositions, 3));

      const emberMat = new THREE.PointsMaterial({
        size: 0.24,
        map: emberTexture,
        color: 0xf0ba68,
        transparent: true,
        opacity: 0.84,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });

      worldGroup.add(new THREE.Points(emberGeo, emberMat));

      // --- MOUSE, SCROLL & VISIBILITY STATE ---
      let targetMouseX = 0;
      let targetMouseY = 0;
      let currentMouseX = 0;
      let currentMouseY = 0;
      let targetScroll = 0;
      let currentScroll = 0;
      let scrollVelocity = 0;
      let prevScroll = 0;
      let isPageVisible = !document.hidden;

      if (!isCoarse) {
        window.addEventListener(
          "pointermove",
          (e) => {
            targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
            targetMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
          },
          { passive: true }
        );
      }

      function readScroll() {
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        targetScroll = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      }
      window.addEventListener("scroll", readScroll, { passive: true });
      readScroll();

      document.addEventListener("visibilitychange", () => {
        isPageVisible = !document.hidden;
      });

      window.addEventListener("resize", () => {
        const mobileNow = window.innerWidth <= 768;
        const dprCap = mobileNow || isCoarse ? 1 : 1.5;
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
        renderer.setSize(window.innerWidth, window.innerHeight);
      });

      const dummyObj = new THREE.Object3D();
      const camHeroPos = new THREE.Vector3();
      const camPourPos = new THREE.Vector3();
      const camTopViewPos = new THREE.Vector3();
      const camFinalPos = new THREE.Vector3();

      const lookHero = new THREE.Vector3();
      const lookPour = new THREE.Vector3();
      const lookTopView = new THREE.Vector3();
      const lookFinal = new THREE.Vector3();

      const clock = new THREE.Clock();

      function animate() {
        requestAnimationFrame(animate);
        if (!isPageVisible) {
          clock.getDelta();
          return;
        }

        const dt = Math.min(clock.getDelta(), 0.05);
        const elapsed = clock.getElapsedTime();

        currentMouseX += (targetMouseX - currentMouseX) * 0.06;
        currentMouseY += (targetMouseY - currentMouseY) * 0.06;
        currentScroll += (targetScroll - currentScroll) * 0.07;

        const rawDelta = Math.abs(currentScroll - prevScroll);
        prevScroll = currentScroll;
        scrollVelocity = Math.min(2.5, scrollVelocity * 0.9 + rawDelta * 26);

        const s = currentScroll;
        const narrow = window.innerWidth <= 768;

        // Live teapot pour: gentle live stream even at s=0, deeper pour on scroll, eases out for top-of-cup view
        const scrollPourBoost = smoothstep(0.04, 0.25, s);
        const topViewBlend = smoothstep(0.65, 0.96, s);
        const liveIdlePour = 0.48 + Math.sin(elapsed * 1.2) * 0.1;
        const pourIntensity =
          THREE.MathUtils.lerp(liveIdlePour, 1.0, scrollPourBoost) * (1 - topViewBlend);
        const fillProgress = smoothstep(0.08, 0.65, s);

        // --- CUP RIG POSITION (ALWAYS CENTERED IN MOBILE TOP BREATHER WINDOW!) ---
        cupRig.scale.setScalar(narrow ? 0.78 : 1.0);
        const cupX = narrow
          ? THREE.MathUtils.lerp(-0.32, 0.0, topViewBlend)
          : THREE.MathUtils.lerp(2.65, 0.0, smoothstep(0.18, 0.85, s));
        const cupY = narrow
          ? THREE.MathUtils.lerp(1.45, -0.25, smoothstep(0.05, 0.55, s)) +
            Math.sin(elapsed * 1.0) * 0.05
          : -0.45 + Math.sin(elapsed * 0.95) * 0.06;
        cupRig.position.set(cupX, cupY, 0.2);

        cupGroup.rotation.y += dt * (THREE.MathUtils.lerp(0.32, 0.2, topViewBlend) + scrollVelocity * 0.35);
        const surfaceLocalY = 1.22 + fillProgress * 0.3;
        coffeeLiquidGroup.position.y = surfaceLocalY;

        // Swirling crema vortex on top of cup
        const vPos = vortexGeo.getAttribute("position");
        for (let i = 0; i < vortexCount; i++) {
          const vd = vortexData[i];
          vd.a += dt * vd.speed * (1 + pourIntensity * 0.85 + topViewBlend * 0.55 + scrollVelocity * 0.4);
          vPos.setX(i, Math.cos(vd.a) * vd.r);
          vPos.setZ(i, Math.sin(vd.a) * vd.r);
        }
        vPos.needsUpdate = true;
        vortexMat.opacity = 0.32 + pourIntensity * 0.25 + topViewBlend * 0.3;

        // Concentric crema ripple rings
        const rippleStrength = Math.max(pourIntensity, topViewBlend * 0.35);
        for (let i = 0; i < rippleRings.length; i++) {
          const r = rippleRings[i];
          r.phase = (r.phase + dt * (0.7 + pourIntensity * 0.55)) % 1;
          r.mesh.scale.setScalar(0.6 + r.phase * 7.2);
          r.mat.opacity = rippleStrength * (1 - r.phase) * 0.44;
        }

        // --- TEAPOT / FLASK ALWAYS INSIDE FRAME ON BOTH MOBILE & DESKTOP ---
        const flaskBaseX = narrow ? 1.38 : 1.98;
        const flaskX = flaskBaseX + topViewBlend * (narrow ? 1.2 : 2.2);
        const flaskY =
          (narrow ? 2.25 : 2.88) +
          topViewBlend * 1.6 +
          Math.sin(elapsed * 1.35) * 0.05;
        const flaskZ = -topViewBlend * 1.1;
        const flaskRz = 0.14 + pourIntensity * 0.56;

        flaskGroup.position.set(flaskX, flaskY, flaskZ);
        flaskGroup.rotation.z = flaskRz;
        flaskGroup.rotation.y = Math.sin(elapsed * 0.8) * 0.08 * (1 - pourIntensity);
        flaskGroup.visible = topViewBlend < 0.96;

        const cosZ = Math.cos(flaskRz);
        const sinZ = Math.sin(flaskRz);
        const spoutLocalX = flaskX + (-1.46 * cosZ - 1.52 * sinZ);
        const spoutLocalY = flaskY + (-1.46 * sinZ + 1.52 * cosZ);
        const impactY = surfaceLocalY * 1.06;

        const isPouring = pourIntensity > 0.18;
        streamInstanced.visible = isPouring;
        splashInstanced.visible = isPouring;

        if (isPouring) {
          for (let i = 0; i < streamBeadCount; i++) {
            const t = (i / streamBeadCount + elapsed * 1.9) % 1;
            const x = THREE.MathUtils.lerp(spoutLocalX, 0, Math.pow(t, 0.85));
            const y = THREE.MathUtils.lerp(spoutLocalY, impactY, t * t * 0.55 + t * 0.45);
            const z = THREE.MathUtils.lerp(flaskZ, 0, t);
            const pulse = 0.88 + Math.sin(t * 14 - elapsed * 18) * 0.14;
            const taper = (1.1 - t * 0.38) * Math.min(1, pourIntensity * 1.15) * pulse;

            dummyObj.position.set(x, y, z);
            dummyObj.rotation.set(0, 0, 0);
            dummyObj.scale.set(taper * 0.9, taper * 1.38, taper * 0.9);
            dummyObj.updateMatrix();
            streamInstanced.setMatrixAt(i, dummyObj.matrix);
          }
          streamInstanced.instanceMatrix.needsUpdate = true;

          for (let i = 0; i < splashCount; i++) {
            const sp = splashDrops[i];
            sp.progress = (sp.progress + dt * sp.speed) % 1;
            const r = sp.progress * sp.dist;
            const arcY = Math.sin(sp.progress * Math.PI) * sp.height * pourIntensity;
            const sc = (1 - sp.progress * 0.6) * pourIntensity;

            dummyObj.position.set(Math.cos(sp.angle) * r, impactY + arcY, Math.sin(sp.angle) * r);
            dummyObj.rotation.set(0, 0, 0);
            dummyObj.scale.setScalar(sc);
            dummyObj.updateMatrix();
            splashInstanced.setMatrixAt(i, dummyObj.matrix);
          }
          splashInstanced.instanceMatrix.needsUpdate = true;
        }

        // --- CAMERA CHOREOGRAPHY (HERO -> POUR -> TOP-OF-CUP OVERHEAD) ---
        const isPortrait = window.innerWidth / window.innerHeight < 0.85;
        const heroZ = isPortrait ? 12.2 : 10.6;

        camHeroPos.set(currentMouseX * 0.55, narrow ? 1.7 : 1.35 - currentMouseY * 0.35, heroZ);
        lookHero.set(narrow ? 0.0 : 0.45, narrow ? 2.2 : 0.35, 0);

        camPourPos.set(
          cupX - (narrow ? 0.15 : 1.0) + currentMouseX * 0.45,
          cupY + (narrow ? 2.1 : 2.55) - currentMouseY * 0.3,
          narrow ? 10.8 : 7.8
        );
        lookPour.set(cupX + (narrow ? 0.15 : 0.35), cupY + 1.55, 0.2);

        camTopViewPos.set(
          cupX + currentMouseX * 0.3,
          cupY + (narrow ? 5.6 : 5.1) - currentMouseY * 0.2,
          narrow ? 1.85 : 1.65
        );
        lookTopView.set(cupX, cupY + 1.36, 0.2);

        const tPour = smoothstep(0.05, 0.35, s);
        camFinalPos.copy(camHeroPos).lerp(camPourPos, tPour);
        lookFinal.copy(lookHero).lerp(lookPour, tPour);

        camFinalPos.lerp(camTopViewPos, topViewBlend);
        lookFinal.lerp(lookTopView, topViewBlend);

        camera.position.copy(camFinalPos);
        camera.lookAt(lookFinal);

        const transitionZoom = window.__cafeTransitionActive ? 7 : 0;
        const baseFov = isPortrait ? 48 : 42;
        const targetFov = baseFov - transitionZoom;
        if (Math.abs(camera.fov - targetFov) > 0.05) {
          camera.fov += (targetFov - camera.fov) * 0.14;
          camera.updateProjectionMatrix();
        }

        const midWarmth = Math.sin(s * Math.PI);
        scene.background.copy(baseBgColor).lerp(midBgColor, midWarmth * 0.7);
        scene.fog.color.copy(scene.background);

        worldGroup.rotation.y = currentMouseX * 0.06;
        worldGroup.rotation.x = currentMouseY * 0.035;
        haloRing1.rotation.z += dt * (0.18 + scrollVelocity * 0.3);

        // Steam sprites
        for (let i = 0; i < steamCount; i++) {
          const p = steamParticles[i];
          p.progress += dt * p.speed * (1 + pourIntensity * 0.4);
          if (p.progress >= 1) p.progress = 0;

          const y = p.progress * 3.2;
          const fadeIn = Math.min(1, p.progress * 4.2);
          const fadeOut = Math.max(0, 1 - Math.pow(p.progress, 1.45));
          p.sprite.material.opacity = fadeIn * fadeOut * (0.34 + pourIntensity * 0.16);

          const swirl = elapsed * 1.2 + p.swirlOffset + p.progress * 3.2;
          p.sprite.position.x = Math.cos(swirl) * p.swirlRadius * (0.4 + p.progress);
          p.sprite.position.z = Math.sin(swirl) * p.swirlRadius * (0.4 + p.progress);
          p.sprite.position.y = y;

          const sc = p.baseScale * (0.7 + p.progress * 1.35);
          p.sprite.scale.set(sc, sc, 1);
        }

        // Floating donuts
        for (let i = 0; i < floatingDonuts.length; i++) {
          const d = floatingDonuts[i];
          d.mesh.position.y =
            d.baseY + Math.sin(elapsed * d.floatSpeed + d.phase) * d.floatAmp + s * 1.4;
          d.mesh.rotation.x += dt * (d.rotSpeedX + scrollVelocity * 0.25);
          d.mesh.rotation.y += dt * (d.rotSpeedY + scrollVelocity * 0.25);
        }

        // Instanced coffee beans
        for (let i = 0; i < beanCount; i++) {
          const b = beanData[i];
          b.rx += dt * (b.rotX + scrollVelocity * 0.4);
          b.ry += dt * (b.rotY + scrollVelocity * 0.4);
          const y = b.baseY + Math.sin(elapsed * b.floatSpeed + b.phase) * b.floatAmp + s * 1.1;
          dummyObj.position.set(b.x, y, b.z);
          dummyObj.rotation.set(b.rx, b.ry, b.rz);
          dummyObj.scale.setScalar(b.scale);
          dummyObj.updateMatrix();
          beanInstanced.setMatrixAt(i, dummyObj.matrix);
        }
        beanInstanced.instanceMatrix.needsUpdate = true;

        // Ember sparks
        const posAttr = emberGeo.getAttribute("position");
        const emberBoost = 1 + scrollVelocity * 0.85;
        for (let i = 0; i < emberCount; i++) {
          const sp = emberSpeeds[i];
          let x = posAttr.getX(i) + Math.sin(elapsed + sp.phase) * sp.drift * dt * emberBoost;
          let y = posAttr.getY(i) + sp.vy * dt * emberBoost;
          if (y > 6.5) {
            y = -6.5;
            x = (Math.random() - 0.5) * (isMobile ? 10 : 18);
          }
          posAttr.setXY(i, x, y);
        }
        posAttr.needsUpdate = true;
        emberMat.opacity = 0.72 + Math.sin(elapsed * 2.2) * 0.14;

        renderer.render(scene, camera);
      }

      animate();
    } catch (err) {
      console.warn("3D background skipped:", err);
    }
  }

  // --------------------------------------------------------------------------
  // LUXURY PAGE TRANSITION CONTROLLER
  // --------------------------------------------------------------------------
  function getPageLabelFromHref(href) {
    const clean = String(href || "").split("#")[0].split("?")[0].toLowerCase();
    if (clean.endsWith("menu.html")) return "Menu & Order";
    if (clean.endsWith("contact.html")) return "About & Contact";
    if (clean.endsWith("index.html") || clean === "" || clean === "./") return "Home";
    return CONFIG.cafeName || "Welcome";
  }

  function initPageTransitions() {
    const overlay = document.getElementById("pageTransitionOverlay");
    const destLabel = document.getElementById("ptDestinationLabel");
    if (!overlay) return;

    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function resetOverlay() {
      window.__cafeTransitionActive = false;
      document.documentElement.classList.remove("is-page-entering", "is-page-revealed");
      overlay.classList.remove("is-closing", "is-opening");
    }

    // Handle bfcache back/forward navigation cleanly
    window.addEventListener("pageshow", (e) => {
      if (e.persisted) {
        resetOverlay();
      }
    });

    // If arriving from another page, unveil the curtain smoothly
    let wasEntering = false;
    try {
      wasEntering = Boolean(sessionStorage.getItem("cafe_page_transition"));
      const savedDest = sessionStorage.getItem("cafe_page_dest");
      if (savedDest && destLabel) destLabel.textContent = savedDest;
      sessionStorage.removeItem("cafe_page_transition");
      sessionStorage.removeItem("cafe_page_dest");
    } catch (e) {}

    if (wasEntering && !prefersReduced) {
      document.documentElement.classList.add("is-page-entering");
      setTimeout(() => {
        document.documentElement.classList.remove("is-page-entering");
        document.documentElement.classList.add("is-page-revealed");
        overlay.classList.add("is-opening");
        setTimeout(() => {
          overlay.classList.remove("is-opening");
        }, 680);
      }, 150);
    } else {
      resetOverlay();
    }

    // Intercept local page links (index.html, menu.html, contact.html)
    document.addEventListener("click", (e) => {
      if (e.defaultPrevented || prefersReduced) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;

      const link = e.target.closest("a[href]");
      if (!link) return;
      if (link.hasAttribute("download") || link.getAttribute("target") === "_blank") return;

      const rawHref = link.getAttribute("href") || "";
      if (
        !rawHref ||
        rawHref.startsWith("#") ||
        rawHref.startsWith("tel:") ||
        rawHref.startsWith("mailto:") ||
        rawHref.startsWith("javascript:")
      ) {
        return;
      }

      let targetUrl;
      try {
        targetUrl = new URL(rawHref, window.location.href);
      } catch (err) {
        return;
      }

      // Skip external origins (handle file:// where origin is "null")
      if (targetUrl.protocol !== window.location.protocol) return;
      if (targetUrl.protocol !== "file:" && targetUrl.origin !== window.location.origin) return;

      // Skip same-page hash jumps
      const samePath = targetUrl.pathname === window.location.pathname && targetUrl.search === window.location.search;
      if (samePath) return;

      // Only transition local HTML pages
      if (!/\.html$/i.test(targetUrl.pathname)) return;

      e.preventDefault();

      // Close drawers if open
      closeCartDrawer();
      const mobileToggle = document.getElementById("mobileNavToggle");
      const mobileDrawer = document.getElementById("mobileNavDrawer");
      if (mobileToggle && mobileDrawer) {
        mobileToggle.setAttribute("aria-expanded", "false");
        mobileDrawer.hidden = true;
      }

      const label = getPageLabelFromHref(targetUrl.pathname);
      if (destLabel) destLabel.textContent = label;

      try {
        sessionStorage.setItem("cafe_page_transition", "1");
        sessionStorage.setItem("cafe_page_dest", label);
      } catch (err) {}

      window.__cafeTransitionActive = true;
      overlay.classList.remove("is-opening");
      // Force reflow so transition always plays cleanly
      void overlay.offsetWidth;
      overlay.classList.add("is-closing");

      setTimeout(() => {
        window.location.href = targetUrl.href;
      }, 500);
    });
  }

  // --------------------------------------------------------------------------
  // BOOTSTRAP
  // --------------------------------------------------------------------------
  document.addEventListener("DOMContentLoaded", () => {
    hydrateSeoAndBrand();
    initPageTransitions();
    initNavigationAndScroll();
    renderSharedFooter();
    renderMobileQuickBar();
    renderCartShell();

    const page = document.body.dataset.page;
    if (page === "home") initHomePage();
    if (page === "menu") initMenuPage();
    if (page === "contact") initContactPage();

    observeReveals();
    initThreeBackground();
  });
})();
