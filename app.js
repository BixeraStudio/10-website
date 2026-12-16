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

    // Cursor-reactive specular spotlight on glass cards & panels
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
    if (badge) badge.textContent = String(count);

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
  // SCROLL REVEAL OBSERVER
  // --------------------------------------------------------------------------
  let revealObserver = null;

  function observeReveals() {
    const items = document.querySelectorAll(".reveal:not(.is-visible)");
    if (!items.length) return;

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
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
      );
    }

    items.forEach((el) => revealObserver.observe(el));
  }

  // --------------------------------------------------------------------------
  // CINEMATIC SCROLL-CHOREOGRAPHED 3D BACKGROUND SCENE (Three.js r128)
  // - Act 1 (Top): Hero latte cup with saucer, spoon & floating treats
  // - Act 2 (Mid-scroll): 3D Coffee Flask glides in, tilts & pours live stream
  //   into the cup with rising liquid level, crema ripples & splash droplets
  // - Act 3 (Lower-scroll): Flask lifts away as camera arcs overhead
  // - Act 4 (Bottom): Camera slowly dives INSIDE the cup into an animated
  //   micro-world of swirling golden crema, rising bubbles & warm ember glow
  // --------------------------------------------------------------------------
  function initThreeBackground() {
    const canvas = document.getElementById("bg-canvas");
    if (!canvas || typeof THREE === "undefined") return;

    try {
      const scene = new THREE.Scene();
      const baseBgColor = new THREE.Color(0x0e0a08);
      const midBgColor = new THREE.Color(0x160e09);
      const insideBgColor = new THREE.Color(0x1b1008);
      scene.background = baseBgColor.clone();
      scene.fog = new THREE.FogExp2(0x0e0a08, 0.04);

      const camera = new THREE.PerspectiveCamera(
        42,
        window.innerWidth / window.innerHeight,
        0.08,
        120
      );
      camera.position.set(0, 1.35, 10.6);

      const renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        antialias: true,
        powerPreference: "high-performance"
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 3));
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.24;

      function smoothstep(edge0, edge1, x) {
        const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
        return t * t * (3 - 2 * t);
      }

      function createGlowTexture(stops) {
        const c = document.createElement("canvas");
        c.width = 256;
        c.height = 256;
        const ctx = c.getContext("2d");
        const grad = ctx.createRadialGradient(128, 128, 4, 128, 128, 128);
        stops.forEach(([pos, col]) => grad.addColorStop(pos, col));
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 256, 256);
        return new THREE.CanvasTexture(c);
      }

      function createLatteArtTexture() {
        const c = document.createElement("canvas");
        c.width = 512;
        c.height = 512;
        const ctx = c.getContext("2d");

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
          ctx.fillStyle = "rgba(248, 226, 192, 0.74)";
          ctx.beginPath();
          ctx.ellipse(-w * 0.34, y, w * 0.42, 16, -0.32, 0, Math.PI * 2);
          ctx.ellipse(w * 0.34, y, w * 0.42, 16, 0.32, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.strokeStyle = "rgba(255, 244, 224, 0.88)";
        ctx.lineWidth = 8;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(0, -130);
        ctx.lineTo(0, 120);
        ctx.stroke();

        ctx.fillStyle = "rgba(255, 240, 214, 0.88)";
        ctx.beginPath();
        ctx.arc(0, -110, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        const tex = new THREE.CanvasTexture(c);
        tex.anisotropy = 4;
        return tex;
      }

      const steamTexture = createGlowTexture([
        [0, "rgba(255, 244, 226, 0.46)"],
        [0.42, "rgba(245, 220, 185, 0.16)"],
        [1, "rgba(0, 0, 0, 0)"]
      ]);

      const emberTexture = createGlowTexture([
        [0, "rgba(255, 234, 178, 1)"],
        [0.35, "rgba(232, 158, 68, 0.56)"],
        [1, "rgba(0, 0, 0, 0)"]
      ]);

      const bokehTexture = createGlowTexture([
        [0, "rgba(248, 210, 145, 0.34)"],
        [0.5, "rgba(224, 152, 66, 0.11)"],
        [1, "rgba(0, 0, 0, 0)"]
      ]);

      const latteTexture = createLatteArtTexture();

      // Cinematic Lighting
      const hemiLight = new THREE.HemisphereLight(0xffe7c6, 0x180e08, 0.92);
      scene.add(hemiLight);

      const keyLight = new THREE.PointLight(0xebb060, 3.2, 36);
      keyLight.position.set(5.5, 5.5, 6.8);
      scene.add(keyLight);

      const warmFill = new THREE.PointLight(0xd9732e, 2.2, 32);
      warmFill.position.set(-7.0, -2.5, 4.5);
      scene.add(warmFill);

      const rimLight = new THREE.PointLight(0xfff2dc, 1.8, 28);
      rimLight.position.set(1.5, 5.0, -5.5);
      scene.add(rimLight);

      // Ambient World Group (donuts, beans, bokeh, embers)
      const worldGroup = new THREE.Group();
      scene.add(worldGroup);

      // Cup + Flask Rig (aligned cleanly so flask always pours dead-center into cup)
      const cupRig = new THREE.Group();
      const desktopBaseCupX = window.innerWidth < 768 ? 0.3 : 2.95;
      cupRig.position.set(desktopBaseCupX, -0.55, 0.2);
      scene.add(cupRig);

      // --- 1. LUXURY 3D COFFEE CUP, SAUCER, SPOON & LIQUID ---
      const cupGroup = new THREE.Group();
      cupGroup.scale.setScalar(1.08);
      cupRig.add(cupGroup);

      const porcelainMat = new THREE.MeshStandardMaterial({
        color: 0x1e140e,
        roughness: 0.22,
        metalness: 0.24,
        side: THREE.DoubleSide
      });

      const goldMat = new THREE.MeshStandardMaterial({
        color: 0xeab464,
        roughness: 0.18,
        metalness: 0.92
      });

      const coffeeSurfaceMat = new THREE.MeshStandardMaterial({
        map: latteTexture,
        roughness: 0.22,
        metalness: 0.1
      });

      // Deeper sculpted cup for dramatic inside-the-cup dive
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
      const cupMesh = new THREE.Mesh(new THREE.LatheGeometry(cupPoints, 96), porcelainMat);
      cupGroup.add(cupMesh);

      const cupRim = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.025, 18, 96), goldMat);
      cupRim.rotation.x = Math.PI / 2;
      cupRim.position.y = 1.78;
      cupGroup.add(cupRim);

      const cupBaseBand = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.015, 12, 72), goldMat);
      cupBaseBand.rotation.x = Math.PI / 2;
      cupBaseBand.position.y = 0.08;
      cupGroup.add(cupBaseBand);

      const handleCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(1.2, 1.5, 0),
        new THREE.Vector3(1.68, 1.44, 0),
        new THREE.Vector3(1.82, 0.98, 0),
        new THREE.Vector3(1.54, 0.56, 0),
        new THREE.Vector3(1.04, 0.5, 0)
      ]);
      const handleMesh = new THREE.Mesh(
        new THREE.TubeGeometry(handleCurve, 36, 0.09, 18, false),
        porcelainMat
      );
      cupGroup.add(handleMesh);

      // Coffee Liquid Surface + Dynamic Fill Group
      const coffeeLiquidGroup = new THREE.Group();
      coffeeLiquidGroup.position.y = 1.18;
      cupGroup.add(coffeeLiquidGroup);

      const coffeeSurface = new THREE.Mesh(new THREE.CircleGeometry(1.12, 64), coffeeSurfaceMat);
      coffeeSurface.rotation.x = -Math.PI / 2;
      coffeeLiquidGroup.add(coffeeSurface);

      // Concentric Crema Ripple Rings (pulse when flask pours)
      const rippleRings = [];
      for (let i = 0; i < 3; i++) {
        const rMat = new THREE.MeshBasicMaterial({
          color: 0xf6d59f,
          transparent: true,
          opacity: 0,
          side: THREE.DoubleSide
        });
        const rMesh = new THREE.Mesh(new THREE.RingGeometry(0.08, 0.13, 48), rMat);
        rMesh.rotation.x = -Math.PI / 2;
        rMesh.position.y = 0.012;
        coffeeLiquidGroup.add(rMesh);
        rippleRings.push({ mesh: rMesh, mat: rMat, phase: i / 3 });
      }

      // Swirling Golden Crema Vortex Particles (visible & luminous inside the cup!)
      const vortexCount = 90;
      const vortexPositions = new Float32Array(vortexCount * 3);
      const vortexData = [];
      for (let i = 0; i < vortexCount; i++) {
        const r = 0.08 + Math.random() * 0.96;
        const a = Math.random() * Math.PI * 2;
        vortexPositions[i * 3] = Math.cos(a) * r;
        vortexPositions[i * 3 + 1] = 0.02 + Math.random() * 0.06;
        vortexPositions[i * 3 + 2] = Math.sin(a) * r;
        vortexData.push({ r, a, speed: 0.65 + (1 - r) * 1.15 });
      }
      const vortexGeo = new THREE.BufferGeometry();
      vortexGeo.setAttribute("position", new THREE.BufferAttribute(vortexPositions, 3));
      const vortexMat = new THREE.PointsMaterial({
        size: 0.085,
        map: emberTexture,
        color: 0xf7d396,
        transparent: true,
        opacity: 0.35,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const vortexPoints = new THREE.Points(vortexGeo, vortexMat);
      coffeeLiquidGroup.add(vortexPoints);

      // Inside-Cup Effervescent Rising Bubbles (animated micro-world when diving inside)
      const insideBubbles = [];
      const bubbleMat = new THREE.MeshStandardMaterial({
        color: 0xf6d59f,
        emissive: 0xd98e32,
        emissiveIntensity: 0.55,
        roughness: 0.12,
        metalness: 0.7,
        transparent: true,
        opacity: 0.78
      });
      const bubbleGeo = new THREE.SphereGeometry(0.026, 12, 10);
      for (let i = 0; i < 42; i++) {
        const b = new THREE.Mesh(bubbleGeo, bubbleMat);
        const angle = Math.random() * Math.PI * 2;
        const rad = 0.1 + Math.random() * 0.92;
        const progress = Math.random();
        b.position.set(Math.cos(angle) * rad, 1.2 + progress * 0.75, Math.sin(angle) * rad);
        const s = 0.55 + Math.random() * 1.1;
        b.scale.setScalar(s);
        cupGroup.add(b);
        insideBubbles.push({
          mesh: b,
          angle,
          rad,
          progress,
          speed: 0.25 + Math.random() * 0.35,
          swirl: (Math.random() - 0.5) * 1.4
        });
      }

      // Warm Interior Espresso Light (illuminates inside the cup during pour & dive)
      const interiorLight = new THREE.PointLight(0xf2ad52, 0.8, 5.5);
      interiorLight.position.set(0, 1.65, 0);
      cupGroup.add(interiorLight);

      // Sculpted Saucer & Golden Spoon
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
      const saucerMesh = new THREE.Mesh(new THREE.LatheGeometry(saucerPoints, 96), porcelainMat);
      cupGroup.add(saucerMesh);

      const saucerGoldRing = new THREE.Mesh(new THREE.TorusGeometry(1.97, 0.018, 14, 96), goldMat);
      saucerGoldRing.rotation.x = Math.PI / 2;
      saucerGoldRing.position.y = 0.13;
      cupGroup.add(saucerGoldRing);

      const spoonGroup = new THREE.Group();
      const spoonHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.032, 1.35, 16), goldMat);
      spoonHandle.rotation.z = Math.PI / 2;
      spoonHandle.position.set(0.35, 0, 0);
      const spoonBowl = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 14), goldMat);
      spoonBowl.scale.set(1.35, 0.35, 0.85);
      spoonBowl.position.set(-0.36, -0.01, 0);
      spoonGroup.add(spoonHandle, spoonBowl);
      spoonGroup.position.set(-0.2, 0.06, 1.42);
      spoonGroup.rotation.y = 0.25;
      spoonGroup.rotation.z = -0.06;
      cupGroup.add(spoonGroup);

      const coasterGlow = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: bokehTexture,
          color: 0xe8b263,
          transparent: true,
          opacity: 0.42,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      coasterGlow.position.set(0, -0.18, 0);
      coasterGlow.scale.set(5.6, 2.8, 1);
      cupGroup.add(coasterGlow);

      // --- 2. 3D POURING COFFEE FLASK (GOOSENECK CARAFE) ---
      const flaskGroup = new THREE.Group();
      flaskGroup.position.set(3.4, 4.6, -0.4);
      cupRig.add(flaskGroup);

      const flaskBronzeMat = new THREE.MeshStandardMaterial({
        color: 0x261710,
        roughness: 0.22,
        metalness: 0.65
      });

      const flaskGlassMat = new THREE.MeshStandardMaterial({
        color: 0x3b1f0e,
        emissive: 0x2a1104,
        emissiveIntensity: 0.35,
        roughness: 0.14,
        metalness: 0.25,
        transparent: true,
        opacity: 0.9
      });

      // Fluted Flask Body
      const flaskPoints = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.68, 0.0),
        new THREE.Vector2(0.76, 0.18),
        new THREE.Vector2(0.72, 0.78),
        new THREE.Vector2(0.52, 1.38),
        new THREE.Vector2(0.42, 1.65),
        new THREE.Vector2(0.46, 1.72),
        new THREE.Vector2(0.4, 1.72),
        new THREE.Vector2(0.37, 1.65)
      ];
      const flaskBody = new THREE.Mesh(new THREE.LatheGeometry(flaskPoints, 64), flaskBronzeMat);
      flaskGroup.add(flaskBody);

      // Warm coffee-filled glass viewing band
      const flaskBand = new THREE.Mesh(new THREE.CylinderGeometry(0.725, 0.755, 0.5, 48), flaskGlassMat);
      flaskBand.position.y = 0.48;
      flaskGroup.add(flaskBand);

      // Gold collar & lid finial
      const flaskCollar = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.025, 16, 48), goldMat);
      flaskCollar.rotation.x = Math.PI / 2;
      flaskCollar.position.y = 1.68;
      flaskGroup.add(flaskCollar);

      const flaskLid = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 48), flaskBronzeMat);
      flaskLid.position.y = 1.74;
      flaskGroup.add(flaskLid);

      const flaskKnob = new THREE.Mesh(new THREE.SphereGeometry(0.09, 20, 16), goldMat);
      flaskKnob.position.y = 1.84;
      flaskGroup.add(flaskKnob);

      // Gooseneck Spout (extends to the left so tilting +Z pours cleanly into cup)
      const spoutCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.62, 0.35, 0),
        new THREE.Vector3(-1.02, 0.55, 0),
        new THREE.Vector3(-1.14, 1.25, 0),
        new THREE.Vector3(-1.42, 1.56, 0)
      ]);
      const spoutMesh = new THREE.Mesh(
        new THREE.TubeGeometry(spoutCurve, 32, 0.065, 16, false),
        flaskBronzeMat
      );
      flaskGroup.add(spoutMesh);

      const spoutTipRing = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.015, 10, 24), goldMat);
      spoutTipRing.position.set(-1.42, 1.56, 0);
      spoutTipRing.rotation.z = Math.PI * 0.35;
      flaskGroup.add(spoutTipRing);

      // Invisible anchor right at spout tip for exact stream origin tracking
      const spoutTipAnchor = new THREE.Object3D();
      spoutTipAnchor.position.set(-1.44, 1.55, 0);
      flaskGroup.add(spoutTipAnchor);

      // Ergonomic Flask Handle (on the right)
      const flaskHandleCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.46, 1.48, 0),
        new THREE.Vector3(1.06, 1.42, 0),
        new THREE.Vector3(1.16, 0.85, 0),
        new THREE.Vector3(0.72, 0.34, 0)
      ]);
      const flaskHandle = new THREE.Mesh(
        new THREE.TubeGeometry(flaskHandleCurve, 28, 0.055, 14, false),
        goldMat
      );
      flaskGroup.add(flaskHandle);

      // --- 3. LIVE POURING COFFEE STREAM & SPLASH DROPLETS ---
      const pourStreamGroup = new THREE.Group();
      cupRig.add(pourStreamGroup);

      const streamMat = new THREE.MeshStandardMaterial({
        color: 0x5c2b10,
        emissive: 0x8f4716,
        emissiveIntensity: 0.45,
        roughness: 0.12,
        metalness: 0.22,
        transparent: true,
        opacity: 0.94
      });

      const streamBeadCount = 44;
      const streamBeadGeo = new THREE.SphereGeometry(0.055, 14, 12);
      const streamBeads = [];
      for (let i = 0; i < streamBeadCount; i++) {
        const m = new THREE.Mesh(streamBeadGeo, streamMat);
        m.visible = false;
        pourStreamGroup.add(m);
        streamBeads.push(m);
      }

      // Splash droplets bouncing at impact point on crema surface
      const splashCount = 16;
      const splashDrops = [];
      const splashGeo = new THREE.SphereGeometry(0.028, 10, 8);
      for (let i = 0; i < splashCount; i++) {
        const drop = new THREE.Mesh(splashGeo, streamMat);
        drop.visible = false;
        pourStreamGroup.add(drop);
        splashDrops.push({
          mesh: drop,
          progress: Math.random(),
          speed: 1.4 + Math.random() * 1.1,
          angle: (i / splashCount) * Math.PI * 2 + Math.random() * 0.4,
          dist: 0.16 + Math.random() * 0.28,
          height: 0.14 + Math.random() * 0.22
        });
      }

      // Golden Orbital Halo Rings
      const haloMat = new THREE.MeshBasicMaterial({
        color: 0xe0a85c,
        transparent: true,
        opacity: 0.15
      });
      const haloRing1 = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.01, 12, 120), haloMat);
      haloRing1.rotation.x = 1.15;
      haloRing1.rotation.y = 0.35;
      cupGroup.add(haloRing1);

      const haloRing2 = new THREE.Mesh(new THREE.TorusGeometry(4.3, 0.008, 12, 120), haloMat);
      haloRing2.rotation.x = -0.9;
      haloRing2.rotation.y = -0.45;
      cupGroup.add(haloRing2);

      // --- 4. RISING SILKY STEAM PARTICLES ---
      const steamCount = 52;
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
        const baseScale = 0.65 + Math.random() * 0.95;
        sprite.scale.set(baseScale, baseScale, 1);
        steamGroup.add(sprite);

        steamParticles.push({
          sprite,
          progress,
          speed: 0.15 + Math.random() * 0.14,
          swirlOffset: Math.random() * Math.PI * 2,
          swirlRadius: 0.16 + Math.random() * 0.34,
          baseScale
        });
      }

      // --- 5. GOURMET SPRINKLED DONUTS ---
      const floatingDonuts = [];
      const doughMat = new THREE.MeshStandardMaterial({
        color: 0xc88a4a,
        roughness: 0.56,
        metalness: 0.05
      });
      const glazeMatDark = new THREE.MeshStandardMaterial({
        color: 0x2a140b,
        roughness: 0.16,
        metalness: 0.22
      });
      const glazeMatCaramel = new THREE.MeshStandardMaterial({
        color: 0xd99648,
        roughness: 0.22,
        metalness: 0.38
      });
      const sprinkleColors = [0xf6d59f, 0xfff5e4, 0xb87432];
      const sprinkleGeo = new THREE.BoxGeometry(0.09, 0.03, 0.03);

      const donutConfigs = [
        { pos: [-4.6, 2.3, -2.4], scale: 0.72, glaze: glazeMatDark },
        { pos: [-5.8, -2.6, -4.2], scale: 0.6, glaze: glazeMatCaramel },
        { pos: [5.6, -3.2, -3.5], scale: 0.66, glaze: glazeMatDark },
        { pos: [0.4, 4.1, -5.2], scale: 0.55, glaze: glazeMatCaramel },
        { pos: [-3.2, -6.2, -2.8], scale: 0.62, glaze: glazeMatDark }
      ];

      donutConfigs.forEach((cfg, idx) => {
        const donut = new THREE.Group();
        const dough = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.29, 26, 54), doughMat);
        const icing = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.265, 22, 54), cfg.glaze);
        icing.position.z = 0.055;
        donut.add(dough, icing);

        for (let s = 0; s < 14; s++) {
          const ang = (s / 14) * Math.PI * 2 + Math.random() * 0.2;
          const rad = 0.54 + Math.random() * 0.26;
          const spr = new THREE.Mesh(
            sprinkleGeo,
            new THREE.MeshStandardMaterial({
              color: sprinkleColors[s % sprinkleColors.length],
              roughness: 0.3,
              metalness: 0.5
            })
          );
          spr.position.set(Math.cos(ang) * rad, Math.sin(ang) * rad, 0.31);
          spr.rotation.z = Math.random() * Math.PI;
          donut.add(spr);
        }

        donut.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
        donut.scale.setScalar(cfg.scale);
        donut.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
        worldGroup.add(donut);

        floatingDonuts.push({
          mesh: donut,
          baseY: cfg.pos[1],
          floatSpeed: 0.42 + idx * 0.11,
          floatAmp: 0.28 + idx * 0.05,
          rotSpeedX: 0.15 + idx * 0.04,
          rotSpeedY: 0.22 + idx * 0.03,
          phase: idx * 1.5
        });
      });

      // --- 6. SCULPTED ROASTED COFFEE BEANS ---
      const floatingBeans = [];
      const beanMat = new THREE.MeshStandardMaterial({
        color: 0x3b2011,
        roughness: 0.38,
        metalness: 0.14
      });
      const seamMat = new THREE.MeshStandardMaterial({
        color: 0x150904,
        roughness: 0.85
      });

      const beanGeo = new THREE.SphereGeometry(0.24, 20, 16);
      beanGeo.scale(1, 0.62, 1.4);
      const seamGeo = new THREE.BoxGeometry(0.045, 0.12, 0.56);

      for (let i = 0; i < 32; i++) {
        const bean = new THREE.Group();
        const body = new THREE.Mesh(beanGeo, beanMat);
        const seam = new THREE.Mesh(seamGeo, seamMat);
        seam.position.y = 0.11;
        bean.add(body, seam);

        const x = (Math.random() - 0.5) * 16;
        const y = (Math.random() - 0.5) * 14;
        const z = -1.2 - Math.random() * 8.5;
        const scale = 0.55 + Math.random() * 0.72;

        bean.position.set(x, y, z);
        bean.scale.setScalar(scale);
        bean.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
        worldGroup.add(bean);

        floatingBeans.push({
          mesh: bean,
          baseY: y,
          floatSpeed: 0.38 + Math.random() * 0.5,
          floatAmp: 0.18 + Math.random() * 0.25,
          rotX: (Math.random() - 0.5) * 0.45,
          rotY: (Math.random() - 0.5) * 0.58,
          phase: Math.random() * Math.PI * 2
        });
      }

      // --- 7. VOLUMETRIC GOLDEN BOKEH ORBS ---
      const bokehOrbs = [];
      for (let i = 0; i < 12; i++) {
        const orbMat = new THREE.SpriteMaterial({
          map: bokehTexture,
          color: i % 2 === 0 ? 0xf2c278 : 0xd8843b,
          transparent: true,
          opacity: 0.24 + Math.random() * 0.2,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        const orb = new THREE.Sprite(orbMat);
        const x = (Math.random() - 0.5) * 18;
        const y = (Math.random() - 0.5) * 14;
        const z = -4.5 - Math.random() * 7;
        const s = 2.4 + Math.random() * 3.4;
        orb.position.set(x, y, z);
        orb.scale.set(s, s, 1);
        worldGroup.add(orb);
        bokehOrbs.push({
          sprite: orb,
          baseY: y,
          baseX: x,
          speed: 0.25 + Math.random() * 0.25,
          phase: Math.random() * Math.PI * 2
        });
      }

      // --- 8. TWINKLING EMBER SPARKS ---
      const emberCount = 120;
      const emberPositions = new Float32Array(emberCount * 3);
      const emberSpeeds = [];

      for (let i = 0; i < emberCount; i++) {
        emberPositions[i * 3] = (Math.random() - 0.5) * 19;
        emberPositions[i * 3 + 1] = (Math.random() - 0.5) * 14;
        emberPositions[i * 3 + 2] = (Math.random() - 0.5) * 11 - 1;
        emberSpeeds.push({
          vy: 0.22 + Math.random() * 0.48,
          drift: (Math.random() - 0.5) * 0.22,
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

      const emberPoints = new THREE.Points(emberGeo, emberMat);
      worldGroup.add(emberPoints);

      // --- MOUSE & SCROLL STATE ---
      let targetMouseX = 0;
      let targetMouseY = 0;
      let currentMouseX = 0;
      let currentMouseY = 0;
      let targetScroll = 0;
      let currentScroll = 0;

      window.addEventListener(
        "pointermove",
        (e) => {
          targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
          targetMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
        },
        { passive: true }
      );

      function readScroll() {
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        targetScroll = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      }
      window.addEventListener("scroll", readScroll, { passive: true });
      readScroll();

      window.addEventListener("resize", () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 3));
        renderer.setSize(window.innerWidth, window.innerHeight);
      });

      // Reusable vectors for zero-GC animation loop
      const spoutWorld = new THREE.Vector3();
      const spoutLocal = new THREE.Vector3();
      const targetStreamEnd = new THREE.Vector3();
      const camHeroPos = new THREE.Vector3();
      const camPourPos = new THREE.Vector3();
      const camOverheadPos = new THREE.Vector3();
      const camInsidePos = new THREE.Vector3();
      const camFinalPos = new THREE.Vector3();

      const lookHero = new THREE.Vector3();
      const lookPour = new THREE.Vector3();
      const lookOverhead = new THREE.Vector3();
      const lookInside = new THREE.Vector3();
      const lookFinal = new THREE.Vector3();

      const clock = new THREE.Clock();

      function animate() {
        requestAnimationFrame(animate);
        const dt = Math.min(clock.getDelta(), 0.05);
        const elapsed = clock.getElapsedTime();

        currentMouseX += (targetMouseX - currentMouseX) * 0.055;
        currentMouseY += (targetMouseY - currentMouseY) * 0.055;
        currentScroll += (targetScroll - currentScroll) * 0.055;

        const s = currentScroll;

        // Scroll phase curves
        const pourEnter = smoothstep(0.05, 0.24, s);
        const pourExit = 1 - smoothstep(0.55, 0.72, s);
        const pourIntensity = pourEnter * pourExit;
        const flaskRetract = smoothstep(0.55, 0.78, s);
        const fillProgress = smoothstep(0.14, 0.62, s);

        const diveApproach = smoothstep(0.58, 0.82, s);
        const diveInside = smoothstep(0.8, 1.0, s);

        // --- CUP RIG & CUP LIQUID LEVEL ---
        const isMobile = window.innerWidth < 768;
        const baseX = isMobile ? 0.25 : 2.95;
        // Center cup gracefully as we pour & dive inside
        const cupX = THREE.MathUtils.lerp(baseX, 0.0, smoothstep(0.18, 0.82, s));
        const cupY = -0.55 + Math.sin(elapsed * 0.85) * 0.05 * (1 - diveInside);
        cupRig.position.set(cupX, cupY, 0.2);

        // Cup slowly rotates; slows gently inside the cup for dreamy swirl
        cupGroup.rotation.y += dt * THREE.MathUtils.lerp(0.28, 0.14, diveInside);
        const surfaceLocalY = 1.18 + fillProgress * 0.34;
        coffeeLiquidGroup.position.y = surfaceLocalY;

        // Rotate swirling crema vortex inside cup
        const vPos = vortexGeo.getAttribute("position");
        for (let i = 0; i < vortexCount; i++) {
          const vd = vortexData[i];
          vd.a += dt * vd.speed * (1 + pourIntensity * 0.8 + diveInside * 0.6);
          vPos.setX(i, Math.cos(vd.a) * vd.r);
          vPos.setZ(i, Math.sin(vd.a) * vd.r);
        }
        vPos.needsUpdate = true;
        vortexMat.opacity = 0.28 + pourIntensity * 0.25 + diveInside * 0.55;
        vortexMat.size = 0.08 + diveInside * 0.06;

        // Animate concentric ripple rings on crema surface during pour & dive
        const rippleStrength = Math.max(pourIntensity, diveInside * 0.45);
        for (let i = 0; i < rippleRings.length; i++) {
          const r = rippleRings[i];
          r.phase = (r.phase + dt * (0.65 + pourIntensity * 0.55)) % 1;
          const scale = 0.6 + r.phase * 7.2;
          r.mesh.scale.setScalar(scale);
          r.mat.opacity = rippleStrength * (1 - r.phase) * 0.42;
        }

        // Animate rising effervescent golden bubbles inside the cup
        for (let i = 0; i < insideBubbles.length; i++) {
          const b = insideBubbles[i];
          b.progress = (b.progress + dt * b.speed * (0.7 + diveInside * 0.9)) % 1;
          const a = b.angle + elapsed * b.swirl * 0.35;
          const y = surfaceLocalY * 0.95 + b.progress * 0.72;
          b.mesh.position.set(Math.cos(a) * b.rad, y, Math.sin(a) * b.rad);
          b.mesh.visible = diveApproach > 0.05 || pourIntensity > 0.1;
        }
        interiorLight.intensity = 0.7 + pourIntensity * 1.6 + diveInside * 2.4;

        // --- FLASK POISE, TILT & LIVE POUR STREAM ---
        const flaskX =
          THREE.MathUtils.lerp(3.5, 1.88, pourEnter) + flaskRetract * 3.2;
        const flaskY =
          THREE.MathUtils.lerp(4.75, 2.95, pourEnter) +
          flaskRetract * 2.9 +
          Math.sin(elapsed * 1.2) * 0.04;
        const flaskZ = THREE.MathUtils.lerp(-0.4, 0.0, pourEnter) - flaskRetract * 1.4;

        flaskGroup.position.set(flaskX, flaskY, flaskZ);
        flaskGroup.rotation.z = 0.06 + pourIntensity * 0.68;
        flaskGroup.rotation.y = Math.sin(elapsed * 0.7) * 0.08 * (1 - pourIntensity);
        flaskGroup.visible = flaskRetract < 0.98;

        // Compute world -> local spout tip for pouring stream
        cupRig.updateMatrixWorld(true);
        spoutTipAnchor.getWorldPosition(spoutWorld);
        spoutLocal.copy(spoutWorld);
        cupRig.worldToLocal(spoutLocal);

        const impactY = surfaceLocalY * 1.08; // scaled by cupGroup 1.08
        targetStreamEnd.set(0, impactY, 0);

        const isPouring = pourIntensity > 0.14;
        for (let i = 0; i < streamBeadCount; i++) {
          const bead = streamBeads[i];
          if (!isPouring) {
            bead.visible = false;
            continue;
          }
          bead.visible = true;
          const t = ((i / streamBeadCount) + elapsed * 1.85) % 1;
          // Parabolic gravity curve from spout tip to cup center
          const x = THREE.MathUtils.lerp(spoutLocal.x, targetStreamEnd.x, Math.pow(t, 0.85));
          const y = THREE.MathUtils.lerp(spoutLocal.y, targetStreamEnd.y, t * t * 0.55 + t * 0.45);
          const z = THREE.MathUtils.lerp(spoutLocal.z, targetStreamEnd.z, t);
          bead.position.set(x, y, z);

          const pulse = 0.85 + Math.sin(t * 14 - elapsed * 18) * 0.16;
          const taper = (1.15 - t * 0.42) * pourIntensity * pulse;
          bead.scale.set(taper * 0.9, taper * 1.35, taper * 0.9);
        }

        // Impact splash droplets
        for (let i = 0; i < splashDrops.length; i++) {
          const sp = splashDrops[i];
          if (!isPouring) {
            sp.mesh.visible = false;
            continue;
          }
          sp.mesh.visible = true;
          sp.progress = (sp.progress + dt * sp.speed) % 1;
          const r = sp.progress * sp.dist;
          const arcY = Math.sin(sp.progress * Math.PI) * sp.height * pourIntensity;
          sp.mesh.position.set(
            Math.cos(sp.angle) * r,
            impactY + arcY,
            Math.sin(sp.angle) * r
          );
          const sc = (1 - sp.progress * 0.6) * pourIntensity;
          sp.mesh.scale.setScalar(sc);
        }

        // --- 4-ACT CAMERA DIVE CHOREOGRAPHY ---
        const parallaxW = 1 - diveInside * 0.82;

        // Act 1: Hero wide composition
        camHeroPos.set(currentMouseX * 0.65, 1.35 - currentMouseY * 0.4, 10.6);
        lookHero.set(0.45, 0.25, 0);

        // Act 2: Pouring showcase framing flask + cup
        camPourPos.set(
          cupX - 1.15 + currentMouseX * 0.5,
          cupY + 2.65 - currentMouseY * 0.35,
          7.4
        );
        lookPour.set(cupX + 0.3, cupY + 1.8, 0.2);

        // Act 3: Overhead sweep over the rim
        camOverheadPos.set(
          cupX + currentMouseX * 0.25,
          cupY + 4.35,
          0.2 + 1.55
        );
        lookOverhead.set(cupX, cupY + 1.35, 0.2);

        // Act 4: Diving INSIDE the cup into the swirling crema & bubbles!
        camInsidePos.set(
          cupX + currentMouseX * 0.14 * parallaxW,
          cupY + 1.78,
          0.2 + 0.22
        );
        lookInside.set(
          cupX + Math.sin(elapsed * 0.35) * 0.12,
          cupY + 1.24,
          0.2 - 0.65
        );

        // Blend seamlessly across the 4 acts
        const tPour = smoothstep(0.06, 0.34, s);
        camFinalPos.copy(camHeroPos).lerp(camPourPos, tPour);
        lookFinal.copy(lookHero).lerp(lookPour, tPour);

        camFinalPos.lerp(camOverheadPos, diveApproach);
        lookFinal.lerp(lookOverhead, diveApproach);

        camFinalPos.lerp(camInsidePos, diveInside);
        lookFinal.lerp(lookInside, diveInside);

        camera.position.copy(camFinalPos);
        camera.lookAt(lookFinal);

        // Gradually widen FOV inside the cup for an immersive wrap-around view
        const transitionZoom = window.__cafeTransitionActive ? 7 : 0;
        const targetFov = 42 + diveInside * 18 - transitionZoom;
        if (Math.abs(camera.fov - targetFov) > 0.05) {
          camera.fov += (targetFov - camera.fov) * 0.14;
          camera.updateProjectionMatrix();
        }

        // Background color & fog density shift warmly into the cup
        const midWarmth = Math.sin(s * Math.PI);
        scene.background
          .copy(baseBgColor)
          .lerp(midBgColor, midWarmth * 0.7)
          .lerp(insideBgColor, diveInside);
        scene.fog.color.copy(scene.background);
        scene.fog.density = 0.04 + diveInside * 0.045;

        // Lighting choreography
        keyLight.position.x = 5.5 - s * 6.5;
        keyLight.position.y = 5.5 - s * 2.5;
        warmFill.position.x = -7.0 + s * 7.5;

        worldGroup.rotation.y = currentMouseX * 0.07 * parallaxW;
        worldGroup.rotation.x = currentMouseY * 0.04 * parallaxW;

        haloRing1.rotation.z += dt * 0.14;
        haloRing2.rotation.z -= dt * 0.1;

        // Rising silky steam particles
        for (let i = 0; i < steamParticles.length; i++) {
          const p = steamParticles[i];
          p.progress += dt * p.speed * (1 + pourIntensity * 0.4);
          if (p.progress >= 1) p.progress = 0;

          const y = p.progress * 3.6;
          const fadeIn = Math.min(1, p.progress * 4.2);
          const fadeOut = Math.max(0, 1 - Math.pow(p.progress, 1.45));
          p.sprite.material.opacity =
            fadeIn * fadeOut * (0.34 + pourIntensity * 0.16) * (1 - diveInside * 0.4);

          const swirl = elapsed * 1.15 + p.swirlOffset + p.progress * 3.4;
          p.sprite.position.x = Math.cos(swirl) * p.swirlRadius * (0.4 + p.progress);
          p.sprite.position.z = Math.sin(swirl) * p.swirlRadius * (0.4 + p.progress);
          p.sprite.position.y = y;

          const sc = p.baseScale * (0.72 + p.progress * 1.45);
          p.sprite.scale.set(sc, sc, 1);
        }

        // Floating donuts
        for (let i = 0; i < floatingDonuts.length; i++) {
          const d = floatingDonuts[i];
          d.mesh.position.y =
            d.baseY + Math.sin(elapsed * d.floatSpeed + d.phase) * d.floatAmp + s * 1.6;
          d.mesh.rotation.x += dt * d.rotSpeedX;
          d.mesh.rotation.y += dt * d.rotSpeedY;
        }

        // Floating coffee beans
        for (let i = 0; i < floatingBeans.length; i++) {
          const b = floatingBeans[i];
          b.mesh.position.y =
            b.baseY + Math.sin(elapsed * b.floatSpeed + b.phase) * b.floatAmp + s * 1.2;
          b.mesh.rotation.x += dt * b.rotX;
          b.mesh.rotation.y += dt * b.rotY;
        }

        // Volumetric golden bokeh orbs
        for (let i = 0; i < bokehOrbs.length; i++) {
          const o = bokehOrbs[i];
          o.sprite.position.y = o.baseY + Math.sin(elapsed * o.speed + o.phase) * 0.55;
          o.sprite.position.x = o.baseX + Math.cos(elapsed * o.speed * 0.7 + o.phase) * 0.4;
        }

        // Twinkling glowing ember sparks
        const posAttr = emberGeo.getAttribute("position");
        for (let i = 0; i < emberCount; i++) {
          const sp = emberSpeeds[i];
          let x = posAttr.getX(i) + Math.sin(elapsed + sp.phase) * sp.drift * dt;
          let y = posAttr.getY(i) + sp.vy * dt;
          if (y > 7.0) {
            y = -7.0;
            x = (Math.random() - 0.5) * 19;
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
    renderCartShell();

    const page = document.body.dataset.page;
    if (page === "home") initHomePage();
    if (page === "menu") initMenuPage();
    if (page === "contact") initContactPage();

    observeReveals();
    initThreeBackground();
  });
})();
