(function () {
  const { PRODUCTS, FAQS = [], formatVND } = window.OscalStore;

  const CART_STORAGE_KEY = 'oscal_gear_cart_v2';
  const ORDERS_STORAGE_KEY = 'oscal_gear_orders_v1';
  const CONSULT_STORAGE_KEY = 'oscal_gear_consult_requests_v1';
  const CONSULT_RESPONSE_MS = 60 * 1000;
  const FEEDBACK_STORAGE_KEY = 'oscal_gear_feedback_v1';
  const USERS_STORAGE_KEY = 'oscal_gear_users_v1';
  const SESSION_STORAGE_KEY = 'oscal_gear_session_v1';
  const COUPONS_STORAGE_KEY = 'oscal_gear_coupons_v1';
  const PRODUCTS_OVERRIDE_STORAGE_KEY = 'oscal_gear_products_override_v1';
  const CUSTOM_PRODUCTS_STORAGE_KEY = 'oscal_gear_custom_products_v1';
  const CUSTOM_ARTICLES_STORAGE_KEY = 'oscal_gear_custom_articles_v1';
  const PRODUCT_ORDER_STORAGE_KEY = 'oscal_gear_product_order_v1';
  const SITE_OVERRIDES_STORAGE_KEY = 'oscal_gear_site_overrides_v1';
  const VISUAL_TEXT_STORAGE_KEY = 'oscal_gear_visual_text_v1';
  const VISUAL_IMAGE_STORAGE_KEY = 'oscal_gear_visual_images_v1';
  const VISUAL_EDIT_SESSION_KEY = 'oscal_gear_visual_edit_v1';
  const AUDIT_STORAGE_KEY = 'oscal_gear_audit_v1';
  const TEAM_CHAT_STORAGE_KEY = 'oscal_gear_team_chat_v1';
  const ATTENDANCE_STORAGE_KEY = 'oscal_gear_attendance_v1';
  const SHIFTS_STORAGE_KEY = 'oscal_gear_shifts_v1';
  const ADMIN_TEXT_STORAGE_KEY = 'oscal_gear_admin_text_v1';
  const ADMIN_LAYOUT_STORAGE_KEY = 'oscal_gear_admin_layout_v1';
  const PRESENCE_STORAGE_KEY = 'oscal_gear_presence_v1';
  const EMAIL_CONFIG_STORAGE_KEY = 'oscal_gear_email_config_v1';
  const ADMIN_SESSION_STORAGE_KEY = 'oscal_gear_admin_session_v1';
  const ADMIN_PIN_STORAGE_KEY = 'oscal_gear_admin_pin_v3';
  const ADMIN_USERNAME = 'oscalhaune';

  // Fixed white and pastel pink appearance. Ignore legacy colour preferences.
  document.documentElement.removeAttribute('data-theme');

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
  const COUPONS = {
    OSCAL10: { type: 'percent', value: 10, label: 'Giảm 10%' },
    ESPORTS200: { type: 'fixed', value: 200000, label: 'Giảm 200.000₫' },
  };

  const CATEGORY_LABELS = {
    mouse: 'Chuột Gaming',
    keyboard: 'Bàn phím cơ HE',
    audio: 'Tai nghe & Mic',
    monitor: 'Màn hình OLED',
    accessory: 'Phụ kiện & Ghế',
  };

  class OscalStoreApp {
    constructor() {
      const path = window.location.pathname;
      this.isSubPage = path.includes('/products/') || path.includes('/news/') || /\/news$/i.test(path);
      this.assetPrefix =
        typeof window.__OSCAL_SITE_PREFIX__ === 'string'
          ? window.__OSCAL_SITE_PREFIX__
          : this.isSubPage
            ? '../'
            : '';

      this.ensureDefaultAdminUser();
      this.applyProductOverrides();
      if (typeof window.__OSCAL_MEDIA_PREFIX__ === 'string' && window.__OSCAL_MEDIA_PREFIX__) {
        Object.values(PRODUCTS).forEach((p) => {
          if (p && typeof p.image === 'string' && !/^(data:|https?:|\/)/i.test(p.image)) {
            p.image = window.__OSCAL_MEDIA_PREFIX__ + p.image.replace(/^\.?\//, '');
          }
        });
      }
      this.currentUser = this.loadCurrentUser();
      this.authMode = 'login';
      this.adminTab = 'overview';
      this.adminOrderFilter = 'all';
      this.adminOrderQuery = '';
      this.adminFeedbackFilter = 'all';
      this.adminProductQuery = '';
      this.adminUserQuery = '';
      this.adminUserSort = 'asc';
      this.adminUserPage = 1;
      this.adminUserPageSize = 10;
      this.adminOverviewPeriod = '7d';
      this.cart = this.loadCart();
      this.activeCategory = 'all';
      this.activePriceRange = 'all';
      this.activeColorFilter = 'all';
      this.activeNewsCategory = 'all';
      this.newsSearchQuery = '';
      this.searchQuery = '';
      this.sortMode = 'featured';
      this.appliedCoupon = null;
      this.selectedPayment = 'cod';
      this.pendingOrderCode = null;
      this.isChatThinking = false;
      this.chatThinkTimer = null;

      document.querySelectorAll('.nav-links a[href^="#"], .hero-banner-overlay a[href^="#"]').forEach((link) => {
        link.addEventListener('click', (e) => {
          const href = link.getAttribute('href') || '';
          const targetId = href.slice(1);
          const targetEl = targetId ? document.getElementById(targetId) : null;
          if (!targetEl) return;
          e.preventDefault();
          const labelText = link.textContent.trim().replace(/\s*\(\d+.*?\)/, '');
          const overlay = document.getElementById('oscal-page-transition');
          const overlayLabel = document.getElementById('oscal-transition-label');
          if (overlay && overlayLabel) {
            overlayLabel.textContent = `Đang chuyển tới ${labelText}...`;
            overlay.classList.add('active');
            setTimeout(() => {
              const top = targetEl.getBoundingClientRect().top + window.scrollY - 82;
              window.scrollTo({ top: Math.max(0, top), behavior: 'auto' });
              overlay.classList.remove('active');
              targetEl.classList.remove('section-focus-fade');
              void targetEl.offsetWidth;
              targetEl.classList.add('section-focus-fade');
            }, 2000);
          } else {
            const top = targetEl.getBoundingClientRect().top + window.scrollY - 82;
            window.scrollTo({ top: Math.max(0, top), behavior: 'auto' });
          }
        });
      });

      this.mountSubpageHeaderSync();
      this.mountSmoothTransitions();
      this.enhanceComparisonTable();
      this.renderHeroNewDrop();
      this.renderHeroPromoCard();
      this.mountAuthUi();
      this.mountCheckoutModal();
      this.mountLookupModal();
      this.mountConsultHistoryModal();
      this.mountAuthModal();
      this.mountAdminModal();
      this.mountPdpSpecModal();
      this.mountChatWidget();
      this.cacheDom();
      this.updateAuthHeader();
      this.touchUserPresence();
      this.updateConsultCount();
      this.bindEvents();
      this.applyInitialUrlQuery();
      this.renderCart();
      this.filterAndSortProducts();
      this.scrollToInitialHash();
      this.applyVisualTextOverrides();
      this.renderAdminPage();
      this.renderDynamicArticlePage();
      this.initVisualEditorIfActive();
      this.syncGlobalSiteConfigOnLoad();
      this.syncStoreDataFromCloud();
      if (!document.getElementById('admin-page-root') && /^https?:/i.test(window.location.protocol)) {
        setInterval(() => {
          if (this.currentUser && (this.currentUser.role === 'staff' || this.currentUser.role === 'support')) {
            this.syncStoreDataFromCloud(false);
          }
        }, 15000);
      }
    }

    mountCheckoutModal() {
      if (document.getElementById('checkout-modal')) return;
      const modalHtml = `
        <div id="checkout-modal" class="checkout-modal" role="dialog" aria-modal="true" aria-labelledby="checkout-title" aria-hidden="true">
          <div class="checkout-dialog">
            <div class="checkout-header">
              <h2 id="checkout-title">Thanh toán &amp; Giao hàng hỏa tốc</h2>
              <button id="close-checkout-btn" type="button" aria-label="Đóng thanh toán" style="font-size:1.5rem;line-height:1;">&times;</button>
            </div>
            <div id="checkout-body"></div>
          </div>
        </div>
      `;
      document.body.insertAdjacentHTML('beforeend', modalHtml);
    }

    mountLookupModal() {
      if (!document.getElementById('open-lookup-btn')) {
        const headerActions = document.querySelector('.header-actions');
        if (headerActions) {
          headerActions.insertAdjacentHTML(
            'afterbegin',
            '<button id="open-lookup-btn" class="header-btn" type="button" aria-label="Tra cứu đơn hàng"><span>Tra cứu đơn</span></button>'
          );
        }
      }
      if (document.getElementById('lookup-modal')) return;
      const lookupHtml = `
        <div id="lookup-modal" class="checkout-modal" role="dialog" aria-modal="true" aria-labelledby="lookup-title" aria-hidden="true">
          <div class="checkout-dialog lookup-dialog-wide">
            <div class="checkout-header">
              <h2 id="lookup-title">Tra cứu đơn hàng OSCAL GEAR</h2>
              <button id="close-lookup-btn" type="button" aria-label="Đóng tra cứu" style="font-size:1.5rem;line-height:1;">&times;</button>
            </div>
            <form id="lookup-form" class="coupon-row" novalidate>
              <label for="lookup-query" class="sr-only">Mã đơn hàng hoặc số điện thoại</label>
              <input id="lookup-query" type="text" placeholder="Nhập mã đơn (VD: OS-123456) hoặc SĐT...">
              <button type="submit" class="btn btn-primary">Tra cứu</button>
            </form>
            <div id="lookup-result" class="order-lookup-result"></div>
          </div>
        </div>
      `;
      document.body.insertAdjacentHTML('beforeend', lookupHtml);
    }

    mountSubpageHeaderSync() {
      if (document.getElementById('admin-page-root') || document.body.classList.contains('oscal-home')) return;
      document.body.classList.add('oscal-home');
      const prefix = typeof this.assetPrefix === 'string' ? this.assetPrefix : '';
      if (!document.querySelector('link[href*="custom.css"]')) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = `${prefix}css/custom.css?v=mod1`;
        document.head.appendChild(link);
      }
      const header = document.querySelector('.site-header');
      if (!header) return;
      const isNews = window.location.pathname.includes('/news/');
      header.innerHTML = `
        <div class="container header-inner">
          <a href="${prefix}index.html" class="brand-logo" aria-label="OSCAL GEAR Trang chủ">
            <span class="brand-mark" aria-hidden="true">OS</span>
            <span>OSCAL<span class="brand-accent">GEAR</span><small class="brand-domain">phamnguyenduchau.id.vn</small></span>
          </a>
          <nav aria-label="Điều hướng chính">
            <ul class="nav-links">
              <li><a href="${prefix}index.html#catalog" ${!isNews ? 'aria-current="page"' : ''}>Cửa hàng (26)</a></li>
              <li><a href="${prefix}index.html#comparison">Bảng thông số</a></li>
              <li><a href="${prefix}news/index.html" ${isNews ? 'aria-current="page"' : ''}>Tin tức (26 bài)</a></li>
              <li><a href="${prefix}index.html#faq">Hỏi đáp</a></li>
            </ul>
          </nav>
          <div class="header-actions">
            <div class="search-box" id="search-box">
              <svg class="search-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
              </svg>
              <label for="search-input" class="sr-only">Tìm kiếm thiết bị gaming</label>
              <input id="search-input" type="search" placeholder="Tìm thiết bị..." autocomplete="off" aria-controls="search-dropdown">
              <div id="search-dropdown" class="search-dropdown" hidden>
                <div class="search-quick-label">Tìm nhanh theo từ khóa</div>
                <div class="search-quick-tags">
                  <button type="button" class="quick-tag-btn" data-quick-search="chuột">Chuột &amp; Lót chuột</button>
                  <button type="button" class="quick-tag-btn" data-quick-search="bàn phím">Bàn phím</button>
                  <button type="button" class="quick-tag-btn" data-quick-search="oled">OLED</button>
                  <button type="button" class="quick-tag-btn" data-quick-search="iem">IEM</button>
                </div>
                <div id="search-results" class="search-results-list"></div>
                <div class="search-dropdown-footer">
                  <span id="search-dropdown-count" style="color:var(--text-muted);">Chọn từ khóa hoặc gõ tên sản phẩm</span>
                  <a href="${prefix}index.html#catalog" id="search-view-catalog-link" style="color:var(--pink);font-weight:700;">Xem trong kho &darr;</a>
                </div>
              </div>
            </div>
            <button id="open-lookup-btn" class="header-btn" type="button" aria-label="Tra cứu đơn hàng">
              <span>Tra cứu đơn</span>
            </button>
            <button id="open-cart-btn" class="header-btn" type="button" aria-label="Mở giỏ hàng">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
              </svg>
              <span>Giỏ hàng</span>
              <span id="cart-count" class="cart-badge">0</span>
            </button>
            <button class="header-btn" id="open-header-support" type="button" aria-label="Lịch sử yêu cầu tư vấn" title="Lịch sử yêu cầu tư vấn">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-2v-6h4zM3 19a2 2 0 0 0 2 2h2v-6H3z"/></svg>
            </button>
            <a href="${prefix}index.html#contact" class="header-btn header-consult">Tư vấn ngay</a>
          </div>
        </div>
        <nav class="mobile-menu-bar" aria-label="Điều hướng nhanh">
          <a href="${prefix}index.html#catalog">Cửa hàng (26)</a>
          <a href="${prefix}index.html#comparison">Thông số</a>
          <a href="${prefix}news/index.html">Tin tức (26 bài)</a>
          <a href="${prefix}index.html#faq">Hỏi đáp</a>
        </nav>
      `;
      document.getElementById('open-header-support')?.addEventListener('click', () => {
        this.headerHistoryOnly = true;
        this.toggleConsultHistoryModal(true);
        this.renderConsultHistory();
      });
    }

    enhanceComparisonTable() {
      const table = document.querySelector('#comparison .spec-table');
      if (!table || table.dataset.thumbsEnhanced) return;
      table.dataset.thumbsEnhanced = '1';
      const allProducts = Object.values(PRODUCTS);
      table.querySelectorAll('tbody tr').forEach((tr) => {
        const firstCell = tr.querySelector('td:first-child');
        if (!firstCell || firstCell.querySelector('img')) return;
        const nameText = firstCell.textContent.trim().toLowerCase();
        const matched = allProducts.find((p) => {
          const pn = (p.name || '').toLowerCase();
          return pn === nameText || pn.includes(nameText) || nameText.includes(pn.replace(/\s+(rgb|gaming|ergonomic|pro|rapid trigger)$/i, ''));
        });
        if (!matched || !matched.image) return;
        const imgSrc = `${this.assetPrefix}${matched.image}`.replace(/^(\.\.\/)+data:/, 'data:');
        const rawText = firstCell.textContent.trim();
        firstCell.innerHTML = `
          <div style="display:flex;align-items:center;gap:10px;">
            <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(rawText)}" width="36" height="36" loading="lazy" style="width:36px;height:36px;object-fit:contain;border-radius:8px;background:#fff7fa;border:1px solid #f0d7e3;padding:2px;flex-shrink:0;">
            <span style="font-weight:700;color:var(--text-main);">${escapeHtml(rawText)}</span>
          </div>
        `;
        if (matched.url) {
          tr.classList.add('spec-row-link');
          tr.title = `Xem chi tiết ${rawText}`;
          tr.addEventListener('click', () => {
            this.navigateSmooth(`${this.assetPrefix}${matched.url}`, `Đang mở ${rawText}...`);
          });
        }
      });
    }

    getNewDropIds() {
      const defaults = ['aero-mini-mg', 'rapid-60-pro-he', 'nova-iem-pro', 'hyper-27-oled-360', 'studio-mic-cast'];
      const ov = this.loadSiteOverrides();
      if (Array.isArray(ov.newDropIds) && ov.newDropIds.length > 0) {
        return ov.newDropIds.filter((id) => Boolean(PRODUCTS[id]));
      }
      return defaults.filter((id) => Boolean(PRODUCTS[id]));
    }

    saveNewDropIds(ids) {
      const ov = this.loadSiteOverrides();
      ov.newDropIds = Array.from(new Set(ids)).filter((id) => Boolean(PRODUCTS[id]));
      this.saveSiteOverrides(ov);
    }

    renderHeroNewDrop() {
      const aside = document.querySelector('.hero-drops');
      if (!aside) return;
      const titleEl = aside.querySelector('.hero-dir-title');
      const promoEl = aside.querySelector('.hero-promo-card');
      aside.querySelectorAll('.drop-item, .hero-drops-list').forEach((el) => el.remove());
      const ids = this.getNewDropIds();
      const itemsHtml = ids
        .map((id) => {
          const p = PRODUCTS[id];
          if (!p) return '';
          const imgSrc = `${this.assetPrefix}${p.image || ''}`.replace(/^(\.\.\/)+data:/, 'data:');
          const href = p.url ? `${this.assetPrefix}${p.url}` : `${this.assetPrefix}article.html?id=${encodeURIComponent(id)}`;
          return `
            <a href="${escapeHtml(href)}" class="drop-item">
              <img decoding="async" src="${escapeHtml(imgSrc)}" alt="${escapeHtml(p.name)}" width="900" height="720">
              <div><div class="drop-item-title">${escapeHtml(p.name)}</div><div class="drop-item-price">${formatVND(p.price || 0)}</div></div><span class="drop-detail">Chi tiết</span>
            </a>
          `;
        })
        .join('');
      const listHtml = `<div class="hero-drops-list">${itemsHtml}</div>`;
      if (promoEl) {
        promoEl.insertAdjacentHTML('beforebegin', listHtml);
      } else if (titleEl) {
        titleEl.insertAdjacentHTML('afterend', listHtml);
      } else {
        aside.insertAdjacentHTML('afterbegin', listHtml);
      }
      const listEl = aside.querySelector('.hero-drops-list');
      if (listEl) {
        if (ids.length > 5) {
          requestAnimationFrame(() => {
            const items = Array.from(listEl.querySelectorAll('.drop-item')).slice(0, 5);
            if (items.length === 5) {
              const firstTop = items[0].offsetTop;
              const fifthBottom = items[4].offsetTop + items[4].offsetHeight;
              listEl.style.maxHeight = `${Math.max(260, fifthBottom - firstTop + 2)}px`;
            } else {
              listEl.style.maxHeight = '340px';
            }
          });
        } else {
          listEl.style.maxHeight = '';
        }
      }
    }

    getCouponAppliesLabel(c) {
      if (!c) return 'Tất cả sản phẩm';
      if (c.appliesToLabel) return c.appliesToLabel;
      if (c.scopeType === 'products' && Array.isArray(c.scopeValues) && c.scopeValues.length > 0) {
        const names = c.scopeValues.map((id) => PRODUCTS[id]?.name || id);
        return names.length === 1 ? `Sản phẩm: ${names[0]}` : `${names.length} sản phẩm: ${names.join(', ')}`;
      }
      if (c.scopeType === 'product' && c.scopeValue && PRODUCTS[c.scopeValue]) {
        return `Sản phẩm: ${PRODUCTS[c.scopeValue].name}`;
      }
      if (c.scopeType === 'category' && c.scopeValue) {
        return `Danh mục: ${CATEGORY_LABELS[c.scopeValue] || c.scopeValue}`;
      }
      return 'Tất cả sản phẩm';
    }

    getCouponEligibleSubtotal(c) {
      if (!c || !c.scopeType || c.scopeType === 'all') {
        return this.cart.reduce((sum, item) => {
          const p = PRODUCTS[item.id];
          return sum + (p ? p.price * item.qty : 0);
        }, 0);
      }
      return this.cart.reduce((sum, item) => {
        const p = PRODUCTS[item.id];
        if (!p) return sum;
        if (c.scopeType === 'products' && Array.isArray(c.scopeValues) && c.scopeValues.includes(item.id)) {
          return sum + p.price * item.qty;
        }
        if (c.scopeType === 'product' && item.id === c.scopeValue) {
          return sum + p.price * item.qty;
        }
        if (c.scopeType === 'category' && p.category === c.scopeValue) {
          return sum + p.price * item.qty;
        }
        return sum;
      }, 0);
    }

    renderHeroPromoCard() {
      const card = document.querySelector('.hero-promo-card');
      if (!card) return;
      const activeEntries = Object.entries(this.getCoupons()).filter(([, c]) => c && c.active !== false);
      const topTwo = activeEntries.slice(0, 2);
      const hasMore = activeEntries.length > 2;
      card.innerHTML = `
        <div class="hero-promo-head">
          <span class="hero-promo-badge">ƯU ĐÃI HÔM NAY</span>
          <span class="hero-promo-note">Bấm để chép mã</span>
        </div>
        <div class="hero-promo-list">
          ${
            topTwo.length === 0
              ? '<div style="grid-column:1/-1;font-size:11px;color:var(--text-muted);text-align:center;padding:6px 0;">Hiện chưa có mã giảm giá nào đang bật.</div>'
              : topTwo
                  .map(
                    ([code, c]) => `
                    <button type="button" class="hero-promo-chip" data-copy-coupon="${escapeHtml(code)}" data-coupon-label="${escapeHtml(c.label || '')}">
                      <strong>${escapeHtml(code)}</strong><span>${escapeHtml(c.label || '')}</span>
                    </button>`
                  )
                  .join('')
          }
        </div>
        ${
          hasMore
            ? `<button type="button" id="open-all-coupons-btn" style="margin-top:8px;width:100%;padding:5px 8px;border-radius:8px;border:1px solid #f4a8c0;background:#fff0f6;color:#db2777;font-size:11px;font-weight:700;cursor:pointer;">+ Xem tất cả (${activeEntries.length} mã giảm giá)</button>`
            : ''
        }
      `;
      document.getElementById('open-all-coupons-btn')?.addEventListener('click', () => {
        if (!this.currentUser) {
          this.showToast('Vui lòng đăng nhập tài khoản để xem và sao chép mã giảm giá.');
          this.toggleAuthModal(true);
          return;
        }
        this.openAllCouponsModal(activeEntries);
      });
    }

    openAllCouponsModal(activeEntries) {
      document.getElementById('all-coupons-modal')?.remove();
      document.body.insertAdjacentHTML(
        'beforeend',
        `
        <div id="all-coupons-modal" class="checkout-modal open" role="dialog" aria-modal="true" aria-labelledby="all-coupons-title" aria-hidden="false" style="z-index:1200;">
          <div class="checkout-dialog" style="max-width:880px;width:94vw;">
            <div class="checkout-header">
              <h2 id="all-coupons-title">Tất cả mã giảm giá đang có (${activeEntries.length})</h2>
              <button id="close-all-coupons-btn" type="button" aria-label="Đóng danh sách mã giảm giá" style="font-size:1.5rem;line-height:1;">&times;</button>
            </div>
            <div class="coupon-cards-grid" style="max-height:64vh;overflow-y:auto;padding-right:4px;margin-bottom:14px;">
              ${activeEntries
                .map(([code, c]) => {
                  const appliesText = this.getCouponAppliesLabel(c);
                  return `
                <div style="border:1.5px solid #f0d7e3;border-radius:14px;padding:14px;background:#ffffff;display:flex;flex-direction:column;gap:10px;box-shadow:0 4px 14px rgba(124,75,100,0.06);">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                    <span style="font-size:0.72rem;font-weight:800;color:#db2777;letter-spacing:0.04em;text-transform:uppercase;">MÃ GIẢM GIÁ • ĐANG ÁP DỤNG</span>
                    <span style="font-size:0.72rem;font-weight:700;padding:3px 8px;border-radius:999px;background:#ecfdf5;color:#059669;">Còn hiệu lực</span>
                  </div>
                  <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;">
                    <div style="background:#fff7fa;border:1px solid #f3dce6;border-radius:10px;padding:8px 10px;">
                      <div style="font-size:0.68rem;font-weight:700;color:#8a6b78;text-transform:uppercase;">Tên mã</div>
                      <div style="font-size:0.98rem;font-weight:900;color:#29151e;margin-top:2px;">${escapeHtml(code)}</div>
                    </div>
                    <div style="background:#fff7fa;border:1px solid #f3dce6;border-radius:10px;padding:8px 10px;">
                      <div style="font-size:0.68rem;font-weight:700;color:#8a6b78;text-transform:uppercase;">Mức giảm</div>
                      <div style="font-size:0.96rem;font-weight:800;color:#db2777;margin-top:2px;">${escapeHtml(c.label || '')}</div>
                    </div>
                    <div style="grid-column:1/-1;background:#fff7fa;border:1px solid #f3dce6;border-radius:10px;padding:8px 10px;">
                      <div style="font-size:0.68rem;font-weight:700;color:#8a6b78;text-transform:uppercase;">Áp dụng cho sản phẩm</div>
                      <div style="font-size:0.86rem;font-weight:700;color:#29151e;margin-top:2px;">${escapeHtml(appliesText)}</div>
                    </div>
                  </div>
                  <button type="button" class="btn btn-primary" style="width:100%;padding:9px 14px;font-size:0.85rem;margin-top:auto;" data-copy-coupon="${escapeHtml(code)}" data-coupon-label="${escapeHtml(c.label || '')}">Sao chép mã ${escapeHtml(code)}</button>
                </div>`;
                })
                .join('')}
            </div>
            <div style="display:flex;justify-content:flex-end;">
              <button type="button" id="all-coupons-done-btn" class="btn btn-secondary">Đóng</button>
            </div>
          </div>
        </div>
        `
      );
      const modal = document.getElementById('all-coupons-modal');
      const closeFn = () => {
        modal?.remove();
        this.drawerBackdrop?.classList.remove('open');
        this.drawerBackdrop?.setAttribute('aria-hidden', 'true');
      };
      this.drawerBackdrop?.classList.add('open');
      this.drawerBackdrop?.setAttribute('aria-hidden', 'false');
      document.getElementById('close-all-coupons-btn')?.addEventListener('click', closeFn);
      document.getElementById('all-coupons-done-btn')?.addEventListener('click', closeFn);
      modal?.addEventListener('click', (e) => {
        if (e.target === modal) closeFn();
      });
    }

    mountPdpSpecModal() {
      const pdpGrid = document.querySelector('.pdp-grid');
      if (!pdpGrid) return;
      const addBtn = pdpGrid.querySelector('[data-add-cart]');
      const btnRow = addBtn?.parentElement;
      if (btnRow && !document.getElementById('pdp-open-specs-btn')) {
        btnRow.classList.add('pdp-action-row');
        btnRow.style.display = 'flex';
        btnRow.style.alignItems = 'center';
        btnRow.style.gap = '8px';
        btnRow.querySelectorAll('.btn').forEach((b) => {
          b.style.whiteSpace = 'nowrap';
          b.style.padding = '10px 14px';
          b.style.fontSize = '0.84rem';
        });
        btnRow.insertAdjacentHTML(
          'beforeend',
          `<button type="button" id="pdp-open-specs-btn" class="btn btn-secondary" style="border-color:var(--pink);color:var(--pink-deep);white-space:nowrap;padding:10px 14px;font-size:0.84rem;">Xem thông số chi tiết</button>`
        );
      }

      if (!document.getElementById('pdp-spec-modal')) {
        document.body.insertAdjacentHTML(
          'beforeend',
          `
          <div id="pdp-spec-modal" class="checkout-modal" role="dialog" aria-modal="true" aria-labelledby="pdp-spec-modal-title" aria-hidden="true" style="z-index:1200;">
            <div class="checkout-dialog" style="max-width:640px;">
              <div class="checkout-header">
                <h2 id="pdp-spec-modal-title">Bảng thông số kỹ thuật chi tiết</h2>
                <button id="close-pdp-spec-btn" type="button" aria-label="Đóng bảng thông số" style="font-size:1.5rem;line-height:1;">&times;</button>
              </div>
              <div id="pdp-spec-modal-body"></div>
            </div>
          </div>
          `
        );
      }

      const modal = document.getElementById('pdp-spec-modal');
      const body = document.getElementById('pdp-spec-modal-body');
      const closeBtn = document.getElementById('close-pdp-spec-btn');
      const closeModal = () => {
        modal?.classList.remove('open');
        modal?.setAttribute('aria-hidden', 'true');
        this.drawerBackdrop?.classList.remove('open');
        this.drawerBackdrop?.setAttribute('aria-hidden', 'true');
      };

      closeBtn?.addEventListener('click', closeModal);
      modal?.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
      });

      document.getElementById('pdp-open-specs-btn')?.addEventListener('click', () => {
        const prodId = addBtn?.dataset.addCart || '';
        const prod = PRODUCTS[prodId] || {};
        const title = pdpGrid.querySelector('h1')?.textContent.trim() || prod.name || 'Sản phẩm OSCAL GEAR';
        const desc = pdpGrid.querySelector('p')?.textContent.trim() || '';
        const rows = Array.from(pdpGrid.querySelectorAll('.spec-table tr')).map((tr) => ({
          label: tr.querySelector('th')?.textContent.trim() || '',
          val: tr.querySelector('td')?.textContent.trim() || '',
        }));
        const catMap = {
          mouse: 'Chuột Gaming',
          keyboard: 'Bàn phím cơ HE',
          audio: 'Tai nghe & Micro',
          monitor: 'Màn hình QD-OLED',
          accessory: 'Phụ kiện & Ghế công thái học',
        };
        const pagePriceMatch = pdpGrid.textContent.match(/\d{1,3}(?:\.\d{3})+₫/);
        const displayPrice = pagePriceMatch ? pagePriceMatch[0] : (prod.price ? formatVND(prod.price) : 'Liên hệ');
        const extraRows = [
          { label: 'Danh mục', val: catMap[prod.category] || 'Gaming Gear' },
          { label: 'Giá niêm yết (VAT)', val: displayPrice },
          { label: 'Chế độ đổi mới', val: '1 đổi 1 trong 30 ngày đầu nếu có lỗi NSX' },
          { label: 'Showroom trải nghiệm', val: '289c/5 kp 2 & 36/6 kp 6 phường Long Bình, Đồng Nai' },
        ];
        const allRows = [...rows, ...extraRows].filter((r) => r.label && r.val);

        if (body) {
          body.innerHTML = `
            <div style="margin-bottom:10px;">
              <div style="font-weight:800;font-size:1.05rem;color:var(--pink-deep);margin-bottom:4px;">${escapeHtml(title)}</div>
              ${desc ? `<p style="font-size:0.84rem;color:var(--text-body);line-height:1.45;margin:0;">${escapeHtml(desc)}</p>` : ''}
            </div>
            <div class="table-wrap" style="border:1px solid var(--border-strong);border-radius:10px;overflow:hidden;margin-bottom:12px;">
              <table class="spec-table" style="width:100%;border-collapse:collapse;">
                <tbody>
                  ${allRows
                    .map(
                      (r) => `
                    <tr style="border-bottom:1px solid var(--border-subtle);">
                      <th scope="row" style="width:36%;padding:7px 10px;background:var(--bg-surface);border-right:1px solid var(--border-subtle);text-align:left;">${escapeHtml(r.label)}</th>
                      <td style="padding:7px 10px;">${escapeHtml(r.val)}</td>
                    </tr>`
                    )
                    .join('')}
                </tbody>
              </table>
            </div>
            <div style="display:flex;justify-content:flex-end;gap:10px;">
              <button type="button" id="pdp-spec-close-footer" class="btn btn-primary">Đóng</button>
            </div>
          `;
          document.getElementById('pdp-spec-close-footer')?.addEventListener('click', closeModal);
        }

        modal?.classList.add('open');
        modal?.setAttribute('aria-hidden', 'false');
        this.drawerBackdrop?.classList.add('open');
        this.drawerBackdrop?.setAttribute('aria-hidden', 'false');
      });
    }

    mountConsultHistoryModal() {
      if (document.getElementById('consult-history-modal')) return;
      const modalHtml = `
        <div id="consult-history-modal" class="checkout-modal" role="dialog" aria-modal="true" aria-labelledby="consult-history-title" aria-hidden="true">
          <div class="checkout-dialog">
            <div class="checkout-header">
              <h2 id="consult-history-title">Lịch sử yêu cầu tư vấn</h2>
              <button id="close-consult-history-btn" type="button" aria-label="Đóng lịch sử tư vấn" style="font-size:1.5rem;line-height:1;">&times;</button>
            </div>
            <button id="new-consult" class="btn consult-action" type="button">+ Yêu cầu tư vấn mới</button>
            <div id="consult-compose" hidden></div>
            <div id="consult-history-list" class="consult-history-list"></div>
          </div>
        </div>
        <div id="consult-reply-modal" class="checkout-modal" role="dialog" aria-modal="true" aria-labelledby="consult-reply-modal-title" aria-hidden="true" style="z-index:1200;">
          <div class="checkout-dialog" style="max-width:520px;">
            <div class="checkout-header">
              <h2 id="consult-reply-modal-title">Phản hồi từ Admin</h2>
              <button id="close-consult-reply-btn" type="button" aria-label="Đóng bảng phản hồi" style="font-size:1.5rem;line-height:1;">&times;</button>
            </div>
            <div id="consult-reply-modal-body"></div>
          </div>
        </div>
      `;
      document.body.insertAdjacentHTML('beforeend', modalHtml);
    }

    cacheDom() {
      this.productGrid = document.getElementById('product-grid');
      this.emptyState = document.getElementById('empty-state');
      this.visibleCountEl = document.getElementById('visible-count');
      this.filterButtons = document.querySelectorAll('#category-filters .filter-pill');
      this.priceButtons = document.querySelectorAll('#price-filters .filter-pill');
      this.colorButtons = document.querySelectorAll('#color-filters .filter-pill');
      this.newsGrid = document.getElementById('news-grid');
      this.newsFilterButtons = document.querySelectorAll('#news-filters .filter-pill');
      this.newsSearchInput = document.getElementById('news-search-input');
      this.newsSearchClear = document.getElementById('news-search-clear');
      this.newsSearchDropdown = document.getElementById('news-search-dropdown');
      this.newsSearchResults = document.getElementById('news-search-results');
      this.newsSearchCount = document.getElementById('news-search-count');
      this.newsResultsCount = document.getElementById('news-results-count');
      this.newsEmptyState = document.getElementById('news-empty-state');
      this.newsResetBtn = document.getElementById('news-reset-btn');
      this.sortSelect = document.getElementById('sort-select');
      this.searchBox = document.getElementById('search-box');
      this.searchInput = document.getElementById('search-input');
      this.searchDropdown = document.getElementById('search-dropdown');
      this.searchResults = document.getElementById('search-results');
      this.searchDropdownCount = document.getElementById('search-dropdown-count');
      this.searchViewCatalogLink = document.getElementById('search-view-catalog-link');
      this.quickSearchBtns = document.querySelectorAll('[data-quick-search]');
      this.resetFiltersBtn = document.getElementById('reset-filters-btn');

      this.cartCount = document.getElementById('cart-count');
      this.cartDrawer = document.getElementById('cart-drawer');
      this.drawerBackdrop = document.getElementById('drawer-backdrop');
      this.cartItemsEl = document.getElementById('cart-items');
      this.cartTotalEl = document.getElementById('cart-total');
      this.openCartBtn = document.getElementById('open-cart-btn');
      this.closeCartBtn = document.getElementById('close-cart-btn');
      this.checkoutBtn = document.getElementById('checkout-btn');

      this.checkoutModal = document.getElementById('checkout-modal');
      this.checkoutBody = document.getElementById('checkout-body');
      this.closeCheckoutBtn = document.getElementById('close-checkout-btn');

      this.lookupModal = document.getElementById('lookup-modal');
      this.openLookupBtn = document.getElementById('open-lookup-btn');
      this.closeLookupBtn = document.getElementById('close-lookup-btn');
      this.lookupForm = document.getElementById('lookup-form');
      this.lookupQuery = document.getElementById('lookup-query');
      this.lookupResult = document.getElementById('lookup-result');

      this.consultHistoryModal = document.getElementById('consult-history-modal');
      this.openConsultHistoryBtn = document.getElementById('open-consult-history-btn');
      this.closeConsultHistoryBtn = document.getElementById('close-consult-history-btn');
      this.consultHistoryList = document.getElementById('consult-history-list');
      this.consultHistoryCount = document.getElementById('consult-history-count');
      this.consultReplyModal = document.getElementById('consult-reply-modal');
      this.consultReplyBody = document.getElementById('consult-reply-modal-body');
      this.closeConsultReplyBtn = document.getElementById('close-consult-reply-btn');

      this.toastEl = document.getElementById('toast');
      this.authHeaderWrap = document.getElementById('auth-header-wrap');
      this.authModal = document.getElementById('auth-modal');
      this.authBody = document.getElementById('auth-body');
      this.closeAuthBtn = document.getElementById('close-auth-btn');
      this.adminModal = document.getElementById('admin-modal');
      this.adminBody = document.getElementById('admin-body');
      this.closeAdminBtn = document.getElementById('close-admin-btn');
    }

    bindInputValidationGuards() {
      if (this._inputGuardsBound) return;
      this._inputGuardsBound = true;
      document.addEventListener('input', (e) => {
        const el = e.target;
        if (!el || el.tagName !== 'INPUT') return;
        const id = el.id || '';
        const isDigitsOnly =
          id === 'contact-phone' ||
          id === 'co-phone' ||
          id === 'inst-account' ||
          id === 'inst-cccd' ||
          id === 'reset-code' ||
          id === 'ac-value' ||
          id === 'np-price' ||
          id === 'np-old-price' ||
          id === 'np-stock' ||
          el.hasAttribute('data-prod-price') ||
          el.hasAttribute('data-prod-stock');
        if (isDigitsOnly) {
          const cleaned = el.value.replace(/\D/g, '');
          if (el.value !== cleaned) el.value = cleaned;
          return;
        }
        const isLettersOnly =
          id === 'contact-name' ||
          id === 'co-name' ||
          id === 'inst-cccd-name' ||
          id === 'art-author';
        if (isLettersOnly) {
          const cleaned = el.value.replace(/[^\p{L}\s.'-]/gu, '');
          if (el.value !== cleaned) el.value = cleaned;
          return;
        }
        if (id === 'ac-code') {
          const cleaned = el.value.toUpperCase().replace(/[^A-Z0-9_-]/g, '');
          if (el.value !== cleaned) el.value = cleaned;
          return;
        }
        if (id === 'reg-username' || id === 'adm-new-username') {
          const cleaned = el.value.replace(/[^a-zA-Z0-9_.-]/g, '');
          if (el.value !== cleaned) el.value = cleaned;
        }
      });
    }

    bindEvents() {
      this.bindInputValidationGuards();
      document.addEventListener('click', (e) => {
        const pwBtn = e.target.closest('[data-toggle-pw]');
        if (pwBtn) {
          const wrap = pwBtn.closest('.password-wrap');
          const input = wrap?.querySelector('input');
          if (input) {
            const isHidden = input.type === 'password';
            input.type = isHidden ? 'text' : 'password';
            pwBtn.setAttribute('aria-pressed', String(isHidden));
            pwBtn.innerHTML = isHidden
              ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>'
              : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';
          }
          return;
        }

        const jumpCat = e.target.closest('[data-category-jump]');
        if (jumpCat) {
          this.setActiveCategory(jumpCat.dataset.categoryJump);
          return;
        }

        const swatchBtn = e.target.closest('[data-color-name]');
        if (swatchBtn) {
          this.selectSwatch(swatchBtn);
          return;
        }

        const addBtn = e.target.closest('[data-add-cart]');
        if (addBtn) {
          const card = addBtn.closest('[data-selected-color]');
          const chosenColor = card ? card.dataset.selectedColor : null;
          this.addToCart(addBtn.dataset.addCart, chosenColor);
          return;
        }

        const qtyBtn = e.target.closest('[data-qty-action]');
        if (qtyBtn) {
          const { key, qtyAction } = qtyBtn.dataset;
          this.updateQuantity(key, qtyAction === 'inc' ? 1 : -1);
          return;
        }

        const copyPromoBtn = e.target.closest('[data-copy-coupon]');
        if (copyPromoBtn) {
          const code = copyPromoBtn.dataset.copyCoupon || '';
          const label = copyPromoBtn.dataset.couponLabel || '';
          if (!this.currentUser) {
            this.showToast('Vui lòng đăng nhập tài khoản để sao chép và sử dụng mã giảm giá.');
            this.toggleAuthModal(true);
            return;
          }
          if (navigator.clipboard?.writeText) {
            navigator.clipboard.writeText(code).catch(() => {});
          }
          this.showToast(`Đã sao chép mã ${code}${label ? ` (${label})` : ''}!`);
          return;
        }

        const copyBtn = e.target.closest('[data-copy]');
        if (copyBtn) {
          const val = copyBtn.dataset.copy;
          navigator.clipboard?.writeText(val).catch(() => {});
          this.showToast(`Đã sao chép: ${val}`);
          return;
        }

        const quickSearchBtn = e.target.closest('[data-quick-search]');
        if (quickSearchBtn) {
          const term = quickSearchBtn.dataset.quickSearch || '';
          const fromDropdown = Boolean(quickSearchBtn.closest('#search-dropdown'));
          this.applyQuickSearch(term, fromDropdown);
          return;
        }

        const newsQuickBtn = e.target.closest('[data-news-quick]');
        if (newsQuickBtn) {
          const term = newsQuickBtn.dataset.newsQuick || '';
          this.newsSearchQuery = term.trim().toLowerCase();
          if (this.newsSearchInput) this.newsSearchInput.value = term;
          if (this.newsSearchClear) this.newsSearchClear.hidden = !term;
          this.syncNewsQuickButtons(term);
          this.filterNews();
          this.renderNewsSearchDropdown();
          this.toggleNewsSearchDropdown(true);
          return;
        }

        if (this.searchBox && !this.searchBox.contains(e.target)) {
          this.toggleSearchDropdown(false);
        }
        if (this.newsSearchInput && !this.newsSearchInput.closest('.news-search-wrap')?.contains(e.target)) {
          this.toggleNewsSearchDropdown(false);
        }
      });

      this.filterButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
          this.setActiveCategory(btn.dataset.category);
        });
      });

      this.priceButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
          this.activePriceRange = btn.dataset.priceRange;
          this.priceButtons.forEach((b) => {
            const isActive = b === btn;
            b.classList.toggle('active', isActive);
            b.setAttribute('aria-pressed', String(isActive));
          });
          this.filterAndSortProducts();
        });
      });

      this.colorButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
          this.activeColorFilter = btn.dataset.colorFilter;
          this.colorButtons.forEach((b) => {
            const isActive = b === btn;
            b.classList.toggle('active', isActive);
            b.setAttribute('aria-pressed', String(isActive));
          });
          this.filterAndSortProducts();
        });
      });

      this.resetFiltersBtn?.addEventListener('click', () => {
        this.activeCategory = 'all';
        this.activePriceRange = 'all';
        this.activeColorFilter = 'all';
        this.searchQuery = '';
        if (this.searchInput) this.searchInput.value = '';
        this.syncFilterGroup(this.filterButtons, 'category', 'all');
        this.syncFilterGroup(this.priceButtons, 'priceRange', 'all');
        this.syncFilterGroup(this.colorButtons, 'colorFilter', 'all');
        this.syncQuickSearchButtons('');
        this.renderSearchDropdown();
        this.filterAndSortProducts();
      });

      this.newsFilterButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
          this.activeNewsCategory = btn.dataset.newsCategory;
          this.newsFilterButtons.forEach((b) => {
            const isActive = b === btn;
            b.classList.toggle('active', isActive);
            b.setAttribute('aria-pressed', String(isActive));
          });
          this.filterNews();
        });
      });

      this.newsSearchInput?.addEventListener('focus', () => {
        this.renderNewsSearchDropdown();
        this.toggleNewsSearchDropdown(true);
      });

      this.newsSearchInput?.addEventListener('click', () => {
        this.renderNewsSearchDropdown();
        this.toggleNewsSearchDropdown(true);
      });

      this.newsSearchInput?.addEventListener('input', (e) => {
        this.newsSearchQuery = e.target.value.trim().toLowerCase();
        if (this.newsSearchClear) {
          this.newsSearchClear.hidden = !this.newsSearchQuery;
        }
        this.syncNewsQuickButtons(this.newsSearchQuery);
        this.filterNews();
        this.renderNewsSearchDropdown();
        this.toggleNewsSearchDropdown(true);
      });

      this.newsSearchInput?.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          this.toggleNewsSearchDropdown(false);
        }
      });

      this.newsSearchClear?.addEventListener('click', () => {
        this.newsSearchQuery = '';
        if (this.newsSearchInput) {
          this.newsSearchInput.value = '';
          this.newsSearchInput.focus();
        }
        if (this.newsSearchClear) this.newsSearchClear.hidden = true;
        this.syncNewsQuickButtons('');
        this.filterNews();
        this.renderNewsSearchDropdown();
        this.toggleNewsSearchDropdown(true);
      });

      this.newsResetBtn?.addEventListener('click', () => {
        this.activeNewsCategory = 'all';
        this.newsSearchQuery = '';
        if (this.newsSearchInput) this.newsSearchInput.value = '';
        if (this.newsSearchClear) this.newsSearchClear.hidden = true;
        this.syncFilterGroup(this.newsFilterButtons, 'newsCategory', 'all');
        this.syncNewsQuickButtons('');
        this.filterNews();
        this.renderNewsSearchDropdown();
        this.toggleNewsSearchDropdown(false);
      });

      const compToggleBtn = document.getElementById('comparison-toggle-btn');
      compToggleBtn?.addEventListener('click', () => {
        const expanded = compToggleBtn.getAttribute('aria-expanded') === 'true';
        const nextExpanded = !expanded;
        document.querySelectorAll('#comparison .comparison-extra').forEach((row) => {
          row.hidden = !nextExpanded;
        });
        compToggleBtn.setAttribute('aria-expanded', String(nextExpanded));
        const label = document.getElementById('comparison-toggle-label');
        if (label) {
          label.textContent = nextExpanded ? 'Thu gọn (hiện 5 sản phẩm tiêu biểu)' : 'Xem thêm 21 sản phẩm còn lại';
        }
      });

      const contactForm = document.getElementById('contact-form');
      const action = document.getElementById('new-consult');
      const compose = document.getElementById('consult-compose');
      const home = contactForm?.parentNode;
      this.showConsultForm = (editing) => {
        if (!action || !compose) return;
        if (editing && !this.currentUser) {
          this._pendingConsultCompose = true;
          this.toggleConsultHistoryModal(false);
          this.showToast('Vui lòng đăng nhập tài khoản để gửi yêu cầu tư vấn và lưu lịch sử.');
          this.toggleAuthModal(true);
          return;
        }
        if (editing && !contactForm) {
          window.location.href = this.assetPrefix + 'index.html#contact';
          return;
        }
        if (contactForm) {
          if (editing) compose.appendChild(contactForm);
          else if (compose.contains(contactForm)) home.appendChild(contactForm);
        }
        this.consultHistoryList.hidden = editing;
        compose.hidden = !editing;
        action.textContent = editing ? '← Xem lịch sử' : '+ Yêu cầu tư vấn mới';
        document.getElementById('consult-history-title').textContent = editing ? 'Yêu cầu tư vấn mới' : 'Lịch sử yêu cầu tư vấn';
        if (editing) {
          document.getElementById('contact-status').textContent = '';
          contactNameInput.focus();
        }
      };
      action?.addEventListener('click', () => this.showConsultForm(compose.hidden));
      this.consultHistoryModal?.addEventListener('click', (e) => {
        if (e.target === this.consultHistoryModal) this.toggleConsultHistoryModal(false);
      });
      // Live input guards: Name (no digits) & Phone (digits only)
      const contactNameInput = document.getElementById('contact-name');
      const contactPhoneInput = document.getElementById('contact-phone');
      contactNameInput?.addEventListener('input', (e) => {
        const cleaned = e.target.value.replace(/\d+/g, '');
        if (cleaned !== e.target.value) e.target.value = cleaned;
      });
      contactPhoneInput?.addEventListener('input', (e) => {
        const cleaned = e.target.value.replace(/\D+/g, '').slice(0, 10);
        if (cleaned !== e.target.value) e.target.value = cleaned;
      });

      contactForm?.addEventListener('submit', (e) => {
        e.preventDefault();
        const statusEl = document.getElementById('contact-status');
        if (!this.currentUser) {
          if (statusEl) {
            statusEl.textContent = 'Vui lòng đăng nhập tài khoản trước khi gửi yêu cầu tư vấn để lưu lịch sử.';
            statusEl.style.color = '#dc2626';
          }
          this.showToast('Vui lòng đăng nhập tài khoản để gửi yêu cầu tư vấn và lưu lịch sử.');
          this.toggleAuthModal(true);
          return;
        }
        const name = contactForm.querySelector('#contact-name')?.value.trim() || '';
        const phone = contactForm.querySelector('#contact-phone')?.value.trim() || '';
        const message = contactForm.querySelector('#contact-message')?.value.trim() || '';
        const topicSelect = contactForm.querySelector('#contact-topic');
        const topicLabel = topicSelect?.selectedOptions?.[0]?.textContent.trim() || 'Tư vấn chung';
        if (!this.isValidName(name)) {
          if (statusEl) {
            statusEl.textContent = 'Họ và tên chỉ được nhập chữ cái, không được nhập số.';
            statusEl.style.color = '#dc2626';
          }
          return;
        }
        if (!this.isValidPhone(phone)) {
          if (statusEl) {
            statusEl.textContent = 'Số điện thoại chỉ được nhập chữ số (10 số, bắt đầu bằng 0), không được nhập chữ.';
            statusEl.style.color = '#dc2626';
          }
          return;
        }
        if (!message) {
          if (statusEl) {
            statusEl.textContent = 'Vui lòng điền nội dung cần tư vấn.';
            statusEl.style.color = '#dc2626';
          }
          return;
        }
        const consult = {
          code: `TV-${Math.floor(100000 + Math.random() * 900000)}`,
          name,
          accountUsername: this.currentUser ? this.currentUser.username : 'Khách vãng lai',
          contact: phone,
          topic: topicLabel,
          message,
          resolved: false,
          adminReply: '',
          adminRepliedAt: '',
          createdAt: Date.now(),
          createdAtText: new Date().toLocaleString('vi-VN'),
        };
        if (!this.saveConsult(consult)) {
          statusEl.textContent = 'Chưa lưu được yêu cầu. Hãy kiểm tra bộ nhớ trình duyệt và thử lại.';
          return;
        }
        this.renderConsultHistory();
        if (statusEl) {
          statusEl.textContent = `Cảm ơn ${name}! OSCAL GEAR đã tiếp nhận yêu cầu #${consult.code} (Chờ Admin xử lý).`;
          statusEl.style.color = '#059669';
        }
        this.showToast(`Đã gửi yêu cầu tư vấn #${consult.code}!`);
        contactForm.reset();
        if (compose?.contains(contactForm)) {
          this.showConsultForm(false);
          action.focus();
        }
      });

      this.sortSelect?.addEventListener('change', (e) => {
        this.sortMode = e.target.value;
        this.filterAndSortProducts();
      });

      this.searchInput?.addEventListener('focus', () => {
        this.renderSearchDropdown();
        this.toggleSearchDropdown(true);
      });

      this.searchInput?.addEventListener('input', (e) => {
        this.searchQuery = e.target.value.trim().toLowerCase();
        this.syncQuickSearchButtons(this.searchQuery);
        this.renderSearchDropdown();
        this.toggleSearchDropdown(true);
        this.filterAndSortProducts();
      });

      this.searchInput?.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          this.toggleSearchDropdown(false);
        } else if (e.key === 'Enter') {
          e.preventDefault();
          this.toggleSearchDropdown(false);
          document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
        }
      });

      this.searchViewCatalogLink?.addEventListener('click', () => {
        this.toggleSearchDropdown(false);
      });

      this.openCartBtn?.addEventListener('click', () => this.toggleCart(true));
      this.closeCartBtn?.addEventListener('click', () => this.toggleCart(false));
      this.drawerBackdrop?.addEventListener('click', () => {
        this.toggleCart(false);
        this.toggleCheckoutModal(false);
        this.toggleLookupModal(false);
        this.toggleConsultHistoryModal(false);
        this.toggleAuthModal(false);
        this.toggleAdminModal(false);
      });

      this.closeAuthBtn?.addEventListener('click', () => this.toggleAuthModal(false));
      this.closeAdminBtn?.addEventListener('click', () => this.toggleAdminModal(false));

      this.closeCheckoutBtn?.addEventListener('click', () => this.toggleCheckoutModal(false));
      this.openLookupBtn?.addEventListener('click', () => {
        this.toggleLookupModal(true);
        this.renderLookupResults('');
      });
      this.closeLookupBtn?.addEventListener('click', () => this.toggleLookupModal(false));
      this.lookupForm?.addEventListener('submit', (e) => {
        e.preventDefault();
        this.renderLookupResults(this.lookupQuery?.value || '');
      });
      this.openConsultHistoryBtn?.addEventListener('click', () => {
        this.toggleConsultHistoryModal(true);
        this.renderConsultHistory();
      });
      this.closeConsultHistoryBtn?.addEventListener('click', () => this.toggleConsultHistoryModal(false));
      this.closeConsultReplyBtn?.addEventListener('click', () => this.toggleConsultReplyModal(false));
      this.consultReplyModal?.addEventListener('click', (e) => {
        if (e.target === this.consultReplyModal) this.toggleConsultReplyModal(false);
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          const userDetailModal = document.getElementById('admin-user-detail-modal');
          if (userDetailModal?.classList.contains('open')) {
            userDetailModal.classList.remove('open');
            this.drawerBackdrop?.classList.remove('open');
            userDetailModal.setAttribute('aria-hidden', 'true');
            this.drawerBackdrop?.setAttribute('aria-hidden', 'true');
          } else if (this.consultReplyModal?.classList.contains('open')) {
            this.toggleConsultReplyModal(false);
          } else if (document.getElementById('pdp-spec-modal')?.classList.contains('open')) {
            const m = document.getElementById('pdp-spec-modal');
            m.classList.remove('open');
            m.setAttribute('aria-hidden', 'true');
            this.drawerBackdrop?.classList.remove('open');
            this.drawerBackdrop?.setAttribute('aria-hidden', 'true');
          } else if (document.getElementById('all-coupons-modal')) {
            document.getElementById('all-coupons-modal')?.remove();
            this.drawerBackdrop?.classList.remove('open');
            this.drawerBackdrop?.setAttribute('aria-hidden', 'true');
          } else if (this.adminModal?.classList.contains('open')) {
            this.toggleAdminModal(false);
          } else if (this.authModal?.classList.contains('open')) {
            this.toggleAuthModal(false);
          } else if (this.consultHistoryModal?.classList.contains('open')) {
            this.toggleConsultHistoryModal(false);
          } else if (this.lookupModal?.classList.contains('open')) {
            this.toggleLookupModal(false);
          } else if (this.checkoutModal?.classList.contains('open')) {
            this.toggleCheckoutModal(false);
          } else if (this.cartDrawer?.classList.contains('open')) {
            this.toggleCart(false);
          } else {
            this.toggleSearchDropdown(false);
          }
        }
      });

      this.checkoutBtn?.addEventListener('click', () => this.openCheckout());
    }

    syncFilterGroup(buttons, dataKey, value) {
      buttons.forEach((b) => {
        const isActive = b.dataset[dataKey] === value;
        b.classList.toggle('active', isActive);
        b.setAttribute('aria-pressed', String(isActive));
      });
    }

    setActiveCategory(category) {
      this.activeCategory = category || 'all';
      this.syncFilterGroup(this.filterButtons, 'category', this.activeCategory);
      this.filterAndSortProducts();
    }

    selectSwatch(swatchBtn) {
      const container = swatchBtn.closest('[data-selected-color]');
      const picker = swatchBtn.closest('.color-picker');
      const colorName = swatchBtn.dataset.colorName;
      const colorImage = swatchBtn.dataset.colorImage;
      if (container) {
        container.dataset.selectedColor = colorName;
        if (colorImage) {
          const targetImg =
            container.querySelector('.product-thumb img') ||
            container.querySelector('.pdp-gallery img');
          if (targetImg) {
            targetImg.src = colorImage;
            const baseAlt = targetImg.dataset.baseAlt || targetImg.alt.split(' - ')[0];
            targetImg.dataset.baseAlt = baseAlt;
            targetImg.alt = `${baseAlt} - ${colorName}`;
          }
        }
      }
      if (picker) {
        picker.querySelectorAll('.swatch-btn').forEach((btn) => {
          const isActive = btn === swatchBtn;
          btn.classList.toggle('active', isActive);
          btn.setAttribute('aria-pressed', String(isActive));
        });
        const label = picker.querySelector('.selected-color-label');
        if (label) label.textContent = colorName;
      }
    }

    applyInitialUrlQuery() {
      const params = new URLSearchParams(window.location.search);
      const q = params.get('q');
      const cat = params.get('category');
      if (cat) {
        this.activeCategory = cat;
        this.syncFilterGroup(this.filterButtons, 'category', cat);
      }
      if (q && this.searchInput) {
        this.searchInput.value = q;
        this.searchQuery = q.trim().toLowerCase();
      }
    }

    scrollToInitialHash() {
      const hash = window.location.hash;
      if (!hash || hash.length < 2) {
        document.documentElement.style.visibility = '';
        return;
      }
      const targetEl = document.getElementById(hash.slice(1));
      if (!targetEl) {
        document.documentElement.style.visibility = '';
        return;
      }
      const jump = () => {
        const top = targetEl.getBoundingClientRect().top + window.scrollY - 82;
        window.scrollTo({ top: Math.max(0, top), behavior: 'auto' });
        document.documentElement.style.visibility = '';
      };
      jump();
      requestAnimationFrame(jump);
      window.addEventListener('load', jump, { once: true });
    }

    toggleSearchDropdown(open) {
      if (!this.searchDropdown || !this.searchInput) return;
      this.searchDropdown.hidden = !open;
      this.searchInput.setAttribute('aria-expanded', String(open));
    }

    syncQuickSearchButtons(term) {
      const normalized = (term || '').trim().toLowerCase();
      document.querySelectorAll('[data-quick-search]').forEach((btn) => {
        const btnTerm = (btn.dataset.quickSearch || '').trim().toLowerCase();
        const isActive = normalized ? btnTerm === normalized : btnTerm === '';
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-pressed', String(isActive));
      });
    }

    applyQuickSearch(term, keepDropdownOpen) {
      const cleaned = (term || '').trim();
      this.searchQuery = cleaned.toLowerCase();
      if (this.searchInput) {
        this.searchInput.value = cleaned;
      }

      // Reset filters so all matching items (e.g. mice + mousepad for "chuột") are shown
      this.activeCategory = 'all';
      this.activePriceRange = 'all';
      this.activeColorFilter = 'all';
      this.syncFilterGroup(this.filterButtons, 'category', 'all');
      this.syncFilterGroup(this.priceButtons, 'priceRange', 'all');
      this.syncFilterGroup(this.colorButtons, 'colorFilter', 'all');
      this.syncQuickSearchButtons(this.searchQuery);

      this.filterAndSortProducts();
      this.renderSearchDropdown();
      this.toggleSearchDropdown(Boolean(keepDropdownOpen));
    }

    matchesProductQuery(product, query) {
      if (!query) return true;
      const haystack = `${product.name} ${product.sku} ${product.keywords || ''}`.toLowerCase();
      return haystack.includes(query);
    }

    renderSearchDropdown() {
      if (!this.searchResults || !this.searchDropdownCount) return;
      const query = this.searchQuery;
      const allProducts = this.getOrderedProducts().filter((p) => !p.hidden);
      const matched = query
        ? allProducts.filter((p) => this.matchesProductQuery(p, query))
        : allProducts.slice(0, 5);

      if (matched.length === 0) {
        this.searchResults.innerHTML =
          '<p style="font-size:0.8rem;color:var(--text-muted);padding:4px 2px;">Không tìm thấy sản phẩm khớp từ khóa. Hãy thử chọn Chuột, Bàn phím, OLED hoặc IEM.</p>';
        this.searchDropdownCount.textContent = '0 kết quả';
        return;
      }

      this.searchResults.innerHTML = matched
        .map(
          (p) => `
          <a href="${this.assetPrefix}${p.url}" class="search-result-item">
            <img src="${/^(data:|https?:)/i.test(p.image) ? p.image : this.assetPrefix + p.image}" alt="${p.name}" loading="lazy">
            <div>
              <div class="search-result-name">${p.name}</div>
              <div class="search-result-meta">${p.sku} • ${p.defaultColor}</div>
            </div>
            <div class="search-result-price">${formatVND(p.price)}</div>
          </a>
        `
        )
        .join('');

      this.searchDropdownCount.textContent = query
        ? `Tìm thấy ${matched.length} sản phẩm`
        : 'Gợi ý nổi bật (26 sản phẩm)';
    }

    matchesPrice(price) {
      if (this.activePriceRange === 'under-2m') return price < 2000000;
      if (this.activePriceRange === '2m-5m') return price >= 2000000 && price <= 5000000;
      if (this.activePriceRange === 'over-5m') return price > 5000000;
      return true;
    }

    filterAndSortProducts() {
      if (!this.productGrid) return;
      const cards = Array.from(this.productGrid.querySelectorAll('.product-card'));
      cards.forEach((card, idx) => {
        if (!card.dataset.defaultOrder) {
          card.dataset.defaultOrder = String(idx);
        }
      });
      let visibleCount = 0;

      cards.forEach((card) => {
        const cat = card.dataset.category;
        const price = Number(card.dataset.price || 0);
        const name = (card.dataset.name || '').toLowerCase();
        const keywords = (PRODUCTS[card.dataset.id]?.keywords || '').toLowerCase();
        const colors = (card.dataset.colors || '').toLowerCase();

        const matchesCat = this.activeCategory === 'all' || cat === this.activeCategory;
        const matchesPrice = this.matchesPrice(price);
        const matchesColor =
          this.activeColorFilter === 'all' || colors.includes(this.activeColorFilter.toLowerCase());
        const matchesQuery =
          !this.searchQuery || name.includes(this.searchQuery) || keywords.includes(this.searchQuery);

        const prod = PRODUCTS[card.dataset.id];
        const isNotHidden = !prod?.hidden;
        const visible = isNotHidden && matchesCat && matchesPrice && matchesColor && matchesQuery;
        card.hidden = !visible;
        if (visible) visibleCount++;
      });

      if (this.sortMode !== 'featured') {
        cards.sort((a, b) => {
          const priceA = Number(a.dataset.price);
          const priceB = Number(b.dataset.price);
          return this.sortMode === 'price-asc' ? priceA - priceB : priceB - priceA;
        });
      } else {
        cards.sort((a, b) => Number(a.dataset.defaultOrder || 0) - Number(b.dataset.defaultOrder || 0));
      }
      cards.forEach((card) => this.productGrid.appendChild(card));

      if (this.visibleCountEl) {
        this.visibleCountEl.textContent = String(visibleCount);
      }
      if (this.emptyState) {
        this.emptyState.hidden = visibleCount > 0;
      }
    }

    normalizeText(str) {
      return String(str || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd');
    }

    newsCardSearchText(card) {
      const altTexts = [...card.querySelectorAll('img')].map((img) => img.alt).join(' ');
      const hrefs = [...card.querySelectorAll('a')].map((a) => a.getAttribute('href')).join(' ');
      return this.normalizeText(
        `${card.textContent} ${card.dataset.newsKeywords || ''} ${altTexts} ${hrefs}`
      );
    }

    matchesNewsQuery(card, queryTokens) {
      if (!queryTokens.length) return true;
      const text = this.newsCardSearchText(card);
      return queryTokens.every((token) => text.includes(token));
    }

    filterNews() {
      if (!this.newsGrid) return;
      const cards = this.newsGrid.querySelectorAll('.news-card');
      const queryTokens = this.normalizeText(this.newsSearchQuery)
        .split(/\s+/)
        .filter(Boolean);
      let visibleCount = 0;

      cards.forEach((card) => {
        const cat = card.dataset.newsCategory;
        const matchCategory = this.activeNewsCategory === 'all' || cat === this.activeNewsCategory;
        const show = matchCategory && this.matchesNewsQuery(card, queryTokens);
        card.hidden = !show;
        if (show) visibleCount += 1;
      });

      if (this.newsResultsCount) {
        this.newsResultsCount.textContent = String(visibleCount);
      }
      if (this.newsEmptyState) {
        this.newsEmptyState.hidden = visibleCount > 0;
      }
    }

    toggleNewsSearchDropdown(open) {
      if (!this.newsSearchDropdown) return;
      this.newsSearchDropdown.hidden = !open;
      this.newsSearchInput?.setAttribute('aria-expanded', String(open));
    }

    syncNewsQuickButtons(term) {
      const normalized = this.normalizeText(term);
      document.querySelectorAll('[data-news-quick]').forEach((btn) => {
        const isActive = normalized === this.normalizeText(btn.dataset.newsQuick);
        btn.classList.toggle('active', isActive);
      });
    }

    renderNewsSearchDropdown() {
      if (!this.newsSearchResults || !this.newsSearchCount || !this.newsGrid) return;
      const queryTokens = this.normalizeText(this.newsSearchQuery)
        .split(/\s+/)
        .filter(Boolean);
      const cards = [...this.newsGrid.querySelectorAll('.news-card')];
      const matched = cards.filter((card) => this.matchesNewsQuery(card, queryTokens));
      const display = matched.slice(0, queryTokens.length ? 8 : 5);

      if (display.length === 0) {
        this.newsSearchResults.innerHTML =
          '<p style="font-size:0.8rem;color:var(--text-muted);padding:4px 2px;">Không tìm thấy bài viết khớp từ khóa. Hãy thử Chuột, Bàn phím, OLED hoặc Tai nghe.</p>';
        this.newsSearchCount.textContent = '0 bài viết';
        return;
      }

      this.newsSearchResults.innerHTML = display
        .map((card) => {
          const titleLink = card.querySelector('.news-title a') || card.querySelector('.news-thumb');
          const img = card.querySelector('.news-thumb img');
          const cat = card.querySelector('.news-cat')?.textContent.trim() || '';
          const date = card.querySelector('time')?.textContent.trim() || '';
          return `
          <a href="${titleLink?.getAttribute('href') || '#'}" class="search-result-item">
            <img src="${img?.getAttribute('src') || ''}" alt="${escapeHtml(img?.alt || '')}" loading="lazy">
            <div>
              <div class="search-result-name">${escapeHtml(titleLink?.textContent.trim() || '')}</div>
              <div class="search-result-meta">${escapeHtml(cat)} • ${escapeHtml(date)}</div>
            </div>
            <span class="search-result-price">Đọc &rarr;</span>
          </a>`;
        })
        .join('');

      this.newsSearchCount.textContent = queryTokens.length
        ? `Tìm thấy ${matched.length} bài viết`
        : 'Gợi ý nổi bật (26 bài viết)';
    }

    loadCart() {
      try {
        if (!this.currentUser) return [];
        if (Array.isArray(this.currentUser.cart)) {
          return this.currentUser.cart.map((item) => ({ ...item }));
        }
        return [];
      } catch {
        return [];
      }
    }

    saveCart() {
      try {
        if (!this.currentUser) return;
        const users = this.loadUsers();
        const idx = users.findIndex((u) => u.username === this.currentUser.username);
        if (idx !== -1) {
          users[idx].cart = this.cart.map((item) => ({ ...item }));
          this.saveUsers(users);
          this.currentUser = users[idx];
        }
      } catch {
        // Ignore storage quota errors
      }
    }

    addToCart(productId, chosenColor, qty = 1) {
      const product = PRODUCTS[productId];
      if (!product) return;
      if (product.hidden || (typeof product.stock === 'number' && product.stock <= 0)) {
        this.showToast(`"${product.name}" hiện đang tạm hết hàng.`);
        return;
      }

      if (!this.currentUser) {
        this._pendingCartItem = {
          productId,
          chosenColor: chosenColor || product.defaultColor || 'Mặc định',
          qty: Math.max(1, Number(qty) || 1),
        };
        this.showToast('Vui lòng đăng nhập tài khoản để thêm sản phẩm vào giỏ hàng.');
        this.toggleAuthModal(true);
        return;
      }

      const addQty = Math.max(1, Number(qty) || 1);
      const color = chosenColor || product.defaultColor || 'Mặc định';
      const variantKey = `${productId}::${color}`;
      const existing = this.cart.find((item) => item.key === variantKey);
      if (existing) {
        existing.qty += addQty;
      } else {
        this.cart.push({ key: variantKey, id: productId, color, qty: addQty });
      }

      this.saveCart();
      this.renderCart();
      this.showToast(`Đã thêm "${product.name} (${color})" vào giỏ hàng`);
    }

    updateQuantity(variantKey, delta) {
      const idx = this.cart.findIndex((item) => item.key === variantKey);
      if (idx === -1) return;

      this.cart[idx].qty += delta;
      if (this.cart[idx].qty <= 0) {
        this.cart.splice(idx, 1);
      }

      this.saveCart();
      this.renderCart();
    }

    getCartTotals() {
      const subtotal = this.cart.reduce((sum, item) => {
        const product = PRODUCTS[item.id];
        return sum + (product ? product.price * item.qty : 0);
      }, 0);

      const shipping = subtotal >= 1000000 || subtotal === 0 ? 0 : 30000;
      let discount = 0;

      const activeCoupons = this.getCoupons();
      if (this.appliedCoupon && activeCoupons[this.appliedCoupon] && activeCoupons[this.appliedCoupon].active !== false) {
        const c = activeCoupons[this.appliedCoupon];
        const eligibleSubtotal = this.getCouponEligibleSubtotal(c);
        discount = c.type === 'percent' ? Math.round((eligibleSubtotal * c.value) / 100) : Math.min(c.value, eligibleSubtotal);
      }

      const total = Math.max(0, subtotal - discount + shipping);
      return { subtotal, shipping, discount, total };
    }

    renderCart() {
      const totalQty = this.cart.reduce((sum, item) => sum + item.qty, 0);
      if (this.cartCount) {
        this.cartCount.textContent = String(totalQty);
      }

      if (!this.cartItemsEl || !this.cartTotalEl) return;

      if (!this.currentUser) {
        this.cartItemsEl.innerHTML = `
          <div style="text-align:center;padding:24px 12px;background:var(--bg-elevated);border:1px solid var(--border-subtle);border-radius:10px;">
            <p style="font-weight:700;color:var(--text-main);margin-bottom:6px;">Bạn chưa đăng nhập</p>
            <p style="color:var(--text-muted);font-size:0.86rem;margin-bottom:14px;">Vui lòng đăng nhập tài khoản để thêm và lưu giữ sản phẩm trong giỏ hàng.</p>
            <button type="button" id="cart-login-prompt-btn" class="btn btn-primary" style="padding:8px 18px;font-size:0.85rem;">Đăng nhập ngay</button>
          </div>
        `;
        document.getElementById('cart-login-prompt-btn')?.addEventListener('click', () => {
          this.toggleCart(false);
          this.toggleAuthModal(true);
        });
        this.cartTotalEl.textContent = '0₫';
        return;
      }

      if (this.cart.length === 0) {
        this.cartItemsEl.innerHTML = '<p style="color:var(--text-muted);font-size:0.9rem;">Giỏ hàng đang trống. Hãy chọn thiết bị và phiên bản màu phù hợp với bạn!</p>';
        this.cartTotalEl.textContent = '0₫';
        return;
      }

      const { subtotal } = this.getCartTotals();
      this.cartItemsEl.innerHTML = this.cart
        .map((item) => {
          const product = PRODUCTS[item.id];
          if (!product) return '';

          const itemImg = (product.colorImages && product.colorImages[item.color]) || product.image;
          const safeColor = escapeHtml(item.color);
          const safeKey = escapeHtml(item.key);
          return `
            <div class="cart-item">
              <img src="${/^(data:|https?:)/i.test(itemImg) ? itemImg : this.assetPrefix + itemImg}" alt="${escapeHtml(product.name)} (${safeColor})">
              <div>
                <div style="font-weight:700;font-size:0.88rem;">${escapeHtml(product.name)}</div>
                <div style="font-size:0.78rem;color:var(--pink);font-weight:600;">Màu: ${safeColor}</div>
                <div style="color:var(--text-main);font-size:0.84rem;font-weight:700;">${formatVND(product.price)}</div>
                <div class="qty-controls">
                  <button type="button" class="qty-btn" data-key="${safeKey}" data-qty-action="dec" aria-label="Giảm số lượng">−</button>
                  <span style="min-width:20px;text-align:center;font-size:0.85rem;">${item.qty}</span>
                  <button type="button" class="qty-btn" data-key="${safeKey}" data-qty-action="inc" aria-label="Tăng số lượng">+</button>
                </div>
              </div>
              <div style="font-weight:700;font-size:0.88rem;color:var(--pink);">${formatVND(product.price * item.qty)}</div>
            </div>
          `;
        })
        .join('');

      this.cartTotalEl.textContent = formatVND(subtotal);
    }

    toggleCart(open) {
      this.cartDrawer?.classList.toggle('open', open);
      this.drawerBackdrop?.classList.toggle('open', open);
      this.cartDrawer?.setAttribute('aria-hidden', String(!open));
      this.drawerBackdrop?.setAttribute('aria-hidden', String(!open));
    }

    toggleCheckoutModal(open) {
      this.checkoutModal?.classList.toggle('open', open);
      this.drawerBackdrop?.classList.toggle('open', open);
      this.checkoutModal?.setAttribute('aria-hidden', String(!open));
      this.drawerBackdrop?.setAttribute('aria-hidden', String(!open));
    }

    openCheckout() {
      if (!this.currentUser) {
        this.toggleCart(false);
        this.showToast('Vui lòng đăng nhập tài khoản để thanh toán đơn hàng.');
        this.toggleAuthModal(true);
        return;
      }

      if (this.cart.length === 0) {
        this.showToast('Giỏ hàng đang trống!');
        return;
      }
      this.toggleCart(false);
      this.pendingOrderCode = `OS-${Math.floor(100000 + Math.random() * 900000)}`;
      this.renderCheckoutForm();
      this.toggleCheckoutModal(true);
    }

    renderPaymentBox(method, amount, memo) {
      if (method === 'vietqr') {
        const bankAcc = '9398314350';
        return `
          <div class="vietqr-box">
            <div class="vietqr-frame" id="vietqr-frame">
              <img src="${this.assetPrefix}images/qr-vietcombank.png" alt="Mã QR Vietcombank ${bankAcc}" style="width:100%;height:100%;object-fit:contain;border-radius:8px;">
            </div>
            <div class="vietqr-info">
              <div>Ngân hàng: <strong>Vietcombank (PGD Chợ Sặt)</strong></div>
              <div>Tên người nhận: <strong>PHAM NGUYEN DUC HAU</strong></div>
              <div>Số tài khoản: <strong>${bankAcc}</strong>
                <button type="button" class="copy-mini-btn" data-copy="${bankAcc}">Sao chép</button>
              </div>
              <div>Số tiền: <strong style="color:var(--pink);">${formatVND(amount)}</strong></div>
              <div>Nội dung CK: <strong>${memo}</strong>
                <button type="button" class="copy-mini-btn" data-copy="${memo}">Sao chép</button>
              </div>
            </div>
          </div>
        `;
      }
      if (method === 'momo') {
        const momoAcc = 'PSP263041300000';
        return `
          <div class="vietqr-box">
            <div class="vietqr-frame" id="vietqr-frame">
              <img src="${this.assetPrefix}images/qr-momo.png" alt="Mã QR MoMo ${momoAcc}" style="width:100%;height:100%;object-fit:contain;border-radius:8px;">
            </div>
            <div class="vietqr-info">
              <div>Ngân hàng / Ví: <strong>MoMo</strong></div>
              <div>Tên người nhận: <strong>PHAM NGUYEN DUC HAU</strong></div>
              <div>Số tài khoản: <strong>${momoAcc}</strong>
                <button type="button" class="copy-mini-btn" data-copy="${momoAcc}">Sao chép</button>
              </div>
              <div>Số tiền: <strong style="color:var(--pink);">${formatVND(amount)}</strong></div>
              <div>Nội dung CK: <strong>${memo}</strong>
                <button type="button" class="copy-mini-btn" data-copy="${memo}">Sao chép</button>
              </div>
            </div>
          </div>
        `;
      }
      if (method === 'installment') {
        const linked = this.linkedInstallmentBank || null;
        const term = Number(this.installmentTerm || 6);
        const monthly = Math.round(amount / term);
        return `
          <div id="installment-box" style="margin-top:12px;padding:14px;border-radius:12px;background:var(--bg-surface);border:1px solid var(--border-strong);">
            <div style="font-weight:700;font-size:0.9rem;color:var(--pink);margin-bottom:10px;">Hồ sơ Trả góp 0% (Liên kết ngân hàng &amp; CCCD)</div>
            <div class="form-grid form-grid-2">
              <div class="form-field">
                <label for="inst-bank">Ngân hàng liên kết *</label>
                <select id="inst-bank" name="instBank">
                  <option value="Vietcombank" ${linked?.bank === 'Vietcombank' ? 'selected' : ''}>Vietcombank</option>
                  <option value="Techcombank" ${linked?.bank === 'Techcombank' ? 'selected' : ''}>Techcombank</option>
                  <option value="MB Bank" ${linked?.bank === 'MB Bank' ? 'selected' : ''}>MB Bank</option>
                  <option value="ACB" ${linked?.bank === 'ACB' ? 'selected' : ''}>ACB</option>
                  <option value="VPBank" ${linked?.bank === 'VPBank' ? 'selected' : ''}>VPBank</option>
                  <option value="BIDV" ${linked?.bank === 'BIDV' ? 'selected' : ''}>BIDV</option>
                </select>
              </div>
              <div class="form-field">
                <label for="inst-term">Kỳ hạn trả góp 0%</label>
                <select id="inst-term" name="instTerm">
                  <option value="3" ${term === 3 ? 'selected' : ''}>3 tháng (${formatVND(Math.round(amount / 3))}/tháng)</option>
                  <option value="6" ${term === 6 ? 'selected' : ''}>6 tháng (${formatVND(Math.round(amount / 6))}/tháng)</option>
                  <option value="9" ${term === 9 ? 'selected' : ''}>9 tháng (${formatVND(Math.round(amount / 9))}/tháng)</option>
                  <option value="12" ${term === 12 ? 'selected' : ''}>12 tháng (${formatVND(Math.round(amount / 12))}/tháng)</option>
                </select>
              </div>
            </div>
            <div class="form-field" style="margin-top:10px;">
              <label for="inst-account">Số tài khoản / Số thẻ ngân hàng *</label>
              <div class="coupon-row">
                <input id="inst-account" name="instAccount" type="text" inputmode="numeric" placeholder="Nhập số TK hoặc 16 số thẻ..." value="${escapeHtml(linked?.account || '')}">
                <button id="inst-link-btn" type="button" class="btn ${linked ? 'btn-primary' : 'btn-secondary'}">${linked ? '✓ Đã liên kết' : 'Liên kết ngân hàng'}</button>
              </div>
              <div id="inst-link-status" style="font-size:0.78rem;margin-top:4px;color:${linked ? 'var(--status-green)' : 'var(--text-muted)'};">
                ${linked ? `Đã liên kết ${escapeHtml(linked.bank)} (****${escapeHtml(linked.account.slice(-4))})` : 'Bắt buộc bấm "Liên kết ngân hàng" trước khi xác nhận đơn trả góp.'}
              </div>
            </div>
            <div class="form-grid form-grid-2" style="margin-top:10px;">
              <div class="form-field">
                <label for="inst-cccd">Số CCCD (12 chữ số) *</label>
                <input id="inst-cccd" name="instCccd" type="text" inputmode="numeric" maxlength="12" placeholder="0790xxxxxxxx">
              </div>
              <div class="form-field">
                <label for="inst-cccd-name">Họ tên trên CCCD *</label>
                <input id="inst-cccd-name" name="instCccdName" type="text" placeholder="PHAM NGUYEN DUC HAU">
              </div>
            </div>
            <div style="margin-top:10px;font-size:0.82rem;color:var(--text-body);">
              Ước tính góp mỗi tháng: <strong id="inst-monthly-preview" style="color:var(--pink);">${formatVND(monthly)}/tháng</strong> (Lãi suất 0%).
            </div>
          </div>
        `;
      }
      return '';
    }

    renderCheckoutForm() {
      if (!this.checkoutBody) return;
      const { subtotal, shipping, discount, total } = this.getCartTotals();

      this.checkoutBody.innerHTML = `
        <form id="checkout-form" novalidate>
          <div class="form-grid form-grid-2">
            <div class="form-field">
              <label for="co-name">Họ và tên *</label>
              <input id="co-name" name="name" type="text" required placeholder="Nguyễn Văn A">
            </div>
            <div class="form-field">
              <label for="co-phone">Số điện thoại *</label>
              <input id="co-phone" name="phone" type="tel" required placeholder="09xx xxx xxx">
            </div>
          </div>

          <div class="form-grid form-grid-2" style="margin-top:12px;">
            <div class="form-field">
              <label for="co-city">Khu vực giao hàng *</label>
              <select id="co-city" name="city">
                <option value="hn">Hà Nội (Giao hỏa tốc 2h)</option>
                <option value="hcm">TP. Hồ Chí Minh (Giao hỏa tốc 2h)</option>
                <option value="other">Tỉnh / Thành khác (1-3 ngày)</option>
              </select>
            </div>
            <div class="form-field">
              <label for="co-payment">Phương thức thanh toán</label>
              <select id="co-payment" name="payment">
                <option value="cod" ${this.selectedPayment === 'cod' ? 'selected' : ''}>COD — Thanh toán khi nhận hàng</option>
                <option value="vietqr" ${this.selectedPayment === 'vietqr' ? 'selected' : ''}>Chuyển khoản Vietcombank (VietQR 24/7)</option>
                <option value="momo" ${this.selectedPayment === 'momo' ? 'selected' : ''}>Thanh toán qua MoMo</option>
                <option value="installment" ${this.selectedPayment === 'installment' ? 'selected' : ''}>Trả góp 0% (Liên kết NH &amp; CCCD)</option>
              </select>
            </div>
          </div>

          <div id="vietqr-container">${this.renderPaymentBox(this.selectedPayment, total, this.pendingOrderCode)}</div>

          <div class="form-field" style="margin-top:12px;">
            <label for="co-address">Địa chỉ nhận hàng *</label>
            <input id="co-address" name="address" type="text" required placeholder="Số nhà, tên đường, phường/xã">
          </div>

          <div class="form-field" style="margin-top:12px;">
            <label for="co-coupon">Mã giảm giá (Thử: OSCAL10 hoặc ESPORTS200)</label>
            <div class="coupon-row">
              <input id="co-coupon" type="text" placeholder="Nhập mã ưu đãi..." value="${this.appliedCoupon || ''}">
              <button id="apply-coupon-btn" type="button" class="btn btn-secondary">Áp dụng</button>
            </div>
          </div>

          <div class="order-summary-box">
            <div class="summary-line"><span>Tạm tính:</span><span>${formatVND(subtotal)}</span></div>
            <div class="summary-line"><span>Phí vận chuyển:</span><span>${shipping === 0 ? 'Miễn phí' : formatVND(shipping)}</span></div>
            ${discount > 0 ? `<div class="summary-line" style="color:var(--status-green);"><span>Giảm giá (${this.appliedCoupon}):</span><span>-${formatVND(discount)}</span></div>` : ''}
            <div class="summary-line total"><span>Tổng thanh toán (VAT):</span><span style="color:var(--pink);">${formatVND(total)}</span></div>
          </div>

          <p id="co-error" class="form-error" hidden></p>

          <button type="submit" class="btn btn-primary" style="width:100%;margin-top:14px;">
            Xác nhận đặt hàng ngay
          </button>
        </form>
      `;

      document.getElementById('apply-coupon-btn')?.addEventListener('click', () => {
        const code = (document.getElementById('co-coupon')?.value || '').trim().toUpperCase();
        if (!code) {
          this.appliedCoupon = null;
          this.renderCheckoutForm();
          return;
        }
        const activeCoupons = this.getCoupons();
        if (activeCoupons[code] && activeCoupons[code].active !== false) {
          const coupon = activeCoupons[code];
          const eligible = this.getCouponEligibleSubtotal(coupon);
          if (eligible <= 0) {
            const err = document.getElementById('co-error');
            const appliesLabel = this.getCouponAppliesLabel(coupon);
            if (err) {
              err.textContent = `Mã ${code} chỉ áp dụng cho: ${appliesLabel}.`;
              err.hidden = false;
            }
            this.showToast(`Mã ${code} chỉ áp dụng cho: ${appliesLabel}`);
            return;
          }
          this.appliedCoupon = code;
          this.showToast(`Đã áp dụng mã ${code} (${coupon.label})`);
          this.renderCheckoutForm();
        } else {
          const err = document.getElementById('co-error');
          if (err) {
            err.textContent = 'Mã giảm giá không hợp lệ hoặc đã tạm khóa.';
            err.hidden = false;
          }
        }
      });

      const bindInstallmentControls = () => {
        const instAcc = document.getElementById('inst-account');
        const instCccd = document.getElementById('inst-cccd');
        const instCccdName = document.getElementById('inst-cccd-name');
        const instTerm = document.getElementById('inst-term');
        const instBank = document.getElementById('inst-bank');
        const instLinkBtn = document.getElementById('inst-link-btn');
        const instLinkStatus = document.getElementById('inst-link-status');
        const monthlyPreview = document.getElementById('inst-monthly-preview');

        instAcc?.addEventListener('input', (e) => {
          const cleaned = e.target.value.replace(/\D+/g, '').slice(0, 19);
          if (cleaned !== e.target.value) e.target.value = cleaned;
        });
        instCccd?.addEventListener('input', (e) => {
          const cleaned = e.target.value.replace(/\D+/g, '').slice(0, 12);
          if (cleaned !== e.target.value) e.target.value = cleaned;
        });
        instCccdName?.addEventListener('input', (e) => {
          const cleaned = e.target.value.replace(/\d+/g, '');
          if (cleaned !== e.target.value) e.target.value = cleaned;
        });
        instTerm?.addEventListener('change', (e) => {
          this.installmentTerm = Number(e.target.value || 6);
          if (monthlyPreview) {
            monthlyPreview.textContent = `${formatVND(Math.round(total / this.installmentTerm))}/tháng`;
          }
        });
        instLinkBtn?.addEventListener('click', () => {
          const bank = instBank?.value || 'Vietcombank';
          const account = (instAcc?.value || '').trim();
          if (account.length < 8) {
            this.showToast('Vui lòng nhập số tài khoản / số thẻ hợp lệ (tối thiểu 8 số).');
            instAcc?.focus();
            return;
          }
          this.linkedInstallmentBank = { bank, account };
          instLinkBtn.textContent = '✓ Đã liên kết';
          instLinkBtn.className = 'btn btn-primary';
          if (instLinkStatus) {
            instLinkStatus.textContent = `Đã liên kết ${bank} (****${account.slice(-4)})`;
            instLinkStatus.style.color = 'var(--status-green)';
          }
          this.showToast(`Đã liên kết ngân hàng ${bank} thành công!`);
        });
      };

      bindInstallmentControls();

      document.getElementById('co-payment')?.addEventListener('change', (e) => {
        this.selectedPayment = e.target.value;
        const qrContainer = document.getElementById('vietqr-container');
        if (qrContainer) {
          qrContainer.innerHTML = this.renderPaymentBox(this.selectedPayment, total, this.pendingOrderCode);
          bindInstallmentControls();
        }
      });

      document.getElementById('co-name')?.addEventListener('input', (e) => {
        const cleaned = e.target.value.replace(/\d+/g, '');
        if (cleaned !== e.target.value) e.target.value = cleaned;
      });
      document.getElementById('co-phone')?.addEventListener('input', (e) => {
        const cleaned = e.target.value.replace(/\D+/g, '').slice(0, 10);
        if (cleaned !== e.target.value) e.target.value = cleaned;
      });

      document.getElementById('checkout-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        this.submitOrder(new FormData(e.target));
      });
    }

    isValidName(name) {
      const trimmed = String(name || '').trim();
      return trimmed.length >= 2 && !/\d/.test(trimmed) && /^[\p{L}\s'.-]+$/u.test(trimmed);
    }

    isValidPhone(phone) {
      const cleaned = String(phone || '').replace(/\s+/g, '');
      return /^0\d{9}$/.test(cleaned);
    }

    submitOrder(formData) {
      const name = String(formData.get('name') || '').trim();
      const phone = String(formData.get('phone') || '').replace(/\s+/g, '');
      const address = String(formData.get('address') || '').trim();
      const city = String(formData.get('city') || 'hn');
      const err = document.getElementById('co-error');

      if (!this.isValidName(name)) {
        if (err) {
          err.textContent = 'Họ và tên chỉ được nhập chữ cái, không được nhập số.';
          err.hidden = false;
        }
        return;
      }

      if (!this.isValidPhone(phone)) {
        if (err) {
          err.textContent = 'Số điện thoại chỉ được nhập chữ số (10 số, bắt đầu bằng 0), không được nhập chữ.';
          err.hidden = false;
        }
        return;
      }

      if (address.length < 6) {
        if (err) {
          err.textContent = 'Vui lòng nhập địa chỉ nhận hàng chi tiết.';
          err.hidden = false;
        }
        return;
      }

      const { total } = this.getCartTotals();
      const payment = String(formData.get('payment') || 'cod');
      let paymentNote = city === 'other' ? 'COD giao tỉnh' : 'COD hỏa tốc 2h';
      if (payment === 'vietqr') {
        paymentNote = 'Chuyển khoản Vietcombank (VietQR)';
      } else if (payment === 'momo') {
        paymentNote = 'Thanh toán ví MoMo';
      } else if (payment === 'installment') {
        const cccd = String(formData.get('instCccd') || '').trim();
        const cccdName = String(formData.get('instCccdName') || '').trim();
        const term = String(formData.get('instTerm') || this.installmentTerm || '6');
        if (!this.linkedInstallmentBank) {
          if (err) {
            err.textContent = 'Vui lòng nhập số tài khoản/thẻ và bấm "Liên kết ngân hàng" để trả góp.';
            err.hidden = false;
          }
          return;
        }
        if (!/^\d{12}$/.test(cccd)) {
          if (err) {
            err.textContent = 'Số CCCD phải gồm đúng 12 chữ số.';
            err.hidden = false;
          }
          return;
        }
        if (!this.isValidName(cccdName)) {
          if (err) {
            err.textContent = 'Vui lòng nhập đúng họ tên trên CCCD.';
            err.hidden = false;
          }
          return;
        }
        paymentNote = `Trả góp 0% (${term} tháng • ${this.linkedInstallmentBank.bank} • CCCD ****${cccd.slice(-4)})`;
      }
      const orderCode = this.pendingOrderCode || `OS-${Math.floor(100000 + Math.random() * 900000)}`;
      const eta = city === 'other' ? '1-3 ngày làm việc' : 'trong vòng 2 giờ tới';

      this.saveOrder({
        orderCode,
        accountUsername: this.currentUser ? this.currentUser.username : '',
        name,
        phone,
        address,
        city,
        payment,
        items: this.cart.map((item) => ({
          id: item.id,
          name: PRODUCTS[item.id]?.name || item.id,
          color: item.color || PRODUCTS[item.id]?.defaultColor || 'Mặc định',
          unitPrice: PRODUCTS[item.id]?.price || 0,
          image: PRODUCTS[item.id]?.image || '',
          qty: item.qty,
        })),
        total,
        status: 'Chờ xác nhận',
        paymentNote,
        createdAtMs: Date.now(),
        createdAt: new Date().toLocaleString('vi-VN'),
      });

      // Deduct purchased quantities from product stock
      const ov = this.loadProductOverrides();
      this.cart.forEach((item) => {
        const prod = PRODUCTS[item.id];
        if (!prod) return;
        const currentStock = typeof prod.stock === 'number' ? prod.stock : 15;
        const nextStock = Math.max(0, currentStock - (item.qty || 1));
        ov[item.id] = { ...(ov[item.id] || {}), stock: nextStock };
      });
      this.saveProductOverrides(ov);
      this.applyProductOverrides();

      this.cart = [];
      this.appliedCoupon = null;
      this.selectedPayment = 'cod';
      this.pendingOrderCode = null;
      this.saveCart();
      this.renderCart();

      this.checkoutBody.innerHTML = `
        <div class="order-success-box">
          <div style="font-size:2.2rem;color:var(--status-green);">&#10004;</div>
          <h3 style="font-size:1.3rem;font-weight:800;margin-top:6px;">Đặt hàng thành công!</h3>
          <span class="order-code">Mã đơn: #${escapeHtml(orderCode)}</span>
          <p style="color:var(--text-body);font-size:0.93rem;">
            Cảm ơn <strong>${escapeHtml(name)}</strong>. Tổng đơn <strong>${formatVND(total)}</strong> sẽ được giao tới <strong>${escapeHtml(address)}</strong> dự kiến <strong>${eta}</strong>. Nhân viên OSCAL GEAR sẽ gọi xác nhận qua số <strong>${escapeHtml(phone)}</strong> trong 5 phút.
          </p>
          ${payment === 'vietqr' ? `<div style="text-align:left;margin-top:14px;">${this.renderVietQRBox(total, orderCode)}</div>` : ''}
          <button id="done-order-btn" type="button" class="btn btn-primary" style="margin-top:18px;">Tiếp tục mua sắm</button>
        </div>
      `;

      document.getElementById('done-order-btn')?.addEventListener('click', () => {
        this.toggleCheckoutModal(false);
      });
    }

    toggleLookupModal(open) {
      this.lookupModal?.classList.toggle('open', open);
      this.drawerBackdrop?.classList.toggle('open', open);
      this.lookupModal?.setAttribute('aria-hidden', String(!open));
      this.drawerBackdrop?.setAttribute('aria-hidden', String(!open));
      if (open) {
        this.lookupQuery?.focus();
      }
    }

    loadOrders() {
      try {
        const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
      } catch {
        return [];
      }
    }

    saveOrder(order) {
      try {
        const orders = this.loadOrders();
        orders.unshift(order);
        localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders.slice(0, 20)));
        this.scheduleStoreDataSync('merge');
      } catch {
        // Ignore storage quota errors
      }
    }

    mountSmoothTransitions() {
      if (!document.getElementById('oscal-page-transition')) {
        document.body.insertAdjacentHTML(
          'beforeend',
          `<div id="oscal-page-transition" class="oscal-transition-curtain" aria-hidden="true">
            <div class="oscal-transition-badge">
              <span class="brand-mark" style="width:26px;height:26px;font-size:0.75rem;">OS</span>
              <span id="oscal-transition-label">Đang chuyển trang...</span>
            </div>
          </div>`
        );
      }
      window.addEventListener('pageshow', () => {
        const el = document.getElementById('oscal-page-transition');
        if (el) el.classList.remove('active');
      });
      if (!this._smoothLinksBound) {
        this._smoothLinksBound = true;
        document.addEventListener('click', (e) => {
          if (e.shiftKey || e.ctrlKey || e.metaKey || e.altKey || e.button !== 0) return;
          const a = e.target.closest('a[href]');
          if (!a) return;
          const href = a.getAttribute('href') || '';
          if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || a.target === '_blank') return;
          if (/^(https?:)?\/\//i.test(href) && !href.includes(window.location.host)) return;
          e.preventDefault();
          const label = href.includes('admin.html')
            ? 'Đang mở Trang Quản trị...'
            : href.includes('#comparison')
              ? 'Đang chuyển tới Bảng thông số...'
              : href.includes('#faq')
                ? 'Đang chuyển tới Hỏi đáp...'
                : href.includes('#catalog')
                  ? 'Đang chuyển tới Cửa hàng...'
                  : (href.includes('news/') || href.includes('article.html'))
                    ? 'Đang mở bài viết...'
                    : href.includes('products/')
                      ? 'Đang mở chi tiết sản phẩm...'
                      : 'Đang chuyển trang...';
          this.navigateSmooth(a.href, label);
        });
      }
    }

    navigateSmooth(url, label = 'Đang chuyển trang...') {
      const curtain = document.getElementById('oscal-page-transition');
      const labelEl = document.getElementById('oscal-transition-label');
      if (labelEl) labelEl.textContent = label;
      if (curtain) {
        curtain.classList.add('active');
        setTimeout(() => {
          window.location.href = url;
        }, 2000);
      } else {
        window.location.href = url;
      }
    }

    getOrderStatusBucket(status) {
      const st = String(status || '').toLowerCase();
      if (st.includes('trả hàng')) return 'return';
      if (st.includes('hủy') || st.includes('từ chối')) return 'cancelled';
      if (st.includes('thành công') || st.includes('đánh giá')) return 'rate';
      if (st.includes('đang giao')) return 'shipping';
      if (st.includes('chờ giao')) return 'wait_ship';
      if (st.includes('chờ lấy') || st.includes('đã duyệt') || st.includes('đóng gói')) return 'pickup';
      return 'confirm';
    }

    renderLookupResults(rawQuery) {
      if (!this.lookupResult) return;
      const isPrivileged = this.isAdmin() || (this.currentUser && (this.currentUser.role === 'staff' || this.currentUser.role === 'support'));

      if (!this.currentUser && !this.isAdmin()) {
        this.lookupResult.innerHTML = `
          <div style="text-align:center;padding:28px 16px;background:var(--bg-elevated);border:1px solid var(--border-subtle);border-radius:10px;">
            <p style="color:var(--text-main);font-weight:700;margin-bottom:6px;">Bạn chưa đăng nhập tài khoản</p>
            <p style="color:var(--text-muted);font-size:0.86rem;margin-bottom:14px;">Vui lòng đăng nhập tài khoản để xem và tra cứu các đơn hàng bạn đã đặt.</p>
            <button type="button" id="lookup-login-btn" class="shopee-btn-primary">Đăng nhập ngay</button>
          </div>
        `;
        document.getElementById('lookup-login-btn')?.addEventListener('click', () => {
          this.toggleLookupModal(false);
          this.toggleAuthModal(true);
        });
        return;
      }

      const query = rawQuery.trim().toUpperCase().replace(/^#/, '');
      const allOrders = this.loadOrders();
      const orders = isPrivileged
        ? allOrders
        : allOrders.filter((o) => o.accountUsername && o.accountUsername === this.currentUser.username);
      if (!this.lookupStatusTab) this.lookupStatusTab = 'all';

      const tabs = [
        { id: 'all', label: 'Tất cả' },
        { id: 'confirm', label: 'Chờ xác nhận' },
        { id: 'pickup', label: 'Chờ lấy hàng' },
        { id: 'wait_ship', label: 'Chờ giao hàng' },
        { id: 'shipping', label: 'Đang giao' },
        { id: 'rate', label: 'Đánh giá' },
        { id: 'cancelled', label: 'Đã hủy' },
        { id: 'return', label: 'Trả hàng' },
      ];

      const searched = query
        ? orders.filter((o) => {
            const itemsText = (o.items || []).map((i) => i.name).join(' ').toUpperCase();
            return (
              String(o.orderCode || '').toUpperCase().includes(query) ||
              String(o.phone || '').includes(query) ||
              String(o.name || '').toUpperCase().includes(query) ||
              itemsText.includes(query)
            );
          })
        : orders;

      const counts = { all: searched.length, confirm: 0, pickup: 0, wait_ship: 0, shipping: 0, rate: 0, cancelled: 0, return: 0 };
      searched.forEach((o) => {
        const b = this.getOrderStatusBucket(o.status);
        counts[b] = (counts[b] || 0) + 1;
      });

      const tabsHtml = `
        <div class="shopee-tabs">
          ${tabs
            .map(
              (t) => `<button type="button" class="shopee-tab-btn ${this.lookupStatusTab === t.id ? 'active' : ''}" data-lookup-tab="${t.id}">${t.label}${counts[t.id] > 0 ? ` (${counts[t.id]})` : ''}</button>`
            )
            .join('')}
        </div>
      `;

      if (orders.length === 0) {
        this.lookupResult.innerHTML = `${tabsHtml}<p style="color:var(--text-muted);font-size:0.9rem;text-align:center;padding:24px 0;">Tài khoản <strong>${escapeHtml(this.currentUser?.username || '')}</strong> chưa có đơn hàng nào.</p>`;
      } else {
        const matched = this.lookupStatusTab === 'all'
          ? searched
          : searched.filter((o) => this.getOrderStatusBucket(o.status) === this.lookupStatusTab);

        if (matched.length === 0) {
          this.lookupResult.innerHTML = `${tabsHtml}<p style="color:var(--text-muted);font-size:0.9rem;text-align:center;padding:24px 0;">Chưa có đơn hàng nào ở mục "${tabs.find((t) => t.id === this.lookupStatusTab)?.label || ''}".</p>`;
        } else {
          this.lookupResult.innerHTML = `${tabsHtml}${matched
            .map((o) => {
              const bucket = this.getOrderStatusBucket(o.status);
              const statusLabel = o.status || 'Chờ xác nhận';
              const statusCaps =
                bucket === 'rate'
                  ? 'HOÀN THÀNH'
                  : bucket === 'cancelled'
                    ? 'ĐÃ HỦY'
                    : bucket === 'return'
                      ? 'TRẢ HÀNG / HOÀN TIỀN'
                      : statusLabel.toUpperCase();
              const prefix = this.assetPrefix || '';

              const itemsHtml = (o.items || [])
                .map((it) => {
                  const prod = PRODUCTS[it.id];
                  const rawImg = it.image || prod?.image || 'images/chuot-gaming-khong-day-logitech-g304-x-superlight-1_3a0b1fcf394e4061ad4f076af74ac53a_master-opt.webp';
                  const imgSrc = `${prefix}${rawImg}`.replace(/^(\.\.\/)+data:/, 'data:').replace(/^(\.\.\/)+(https?:)/, '$2');
                  const unitPrice = it.unitPrice || prod?.price || Math.round((o.total || 0) / Math.max(1, it.qty || 1));
                  const variation = it.color || prod?.defaultColor || 'Tiêu chuẩn';
                  return `
                    <div class="shopee-item-row">
                      <img class="shopee-item-thumb" src="${escapeHtml(imgSrc)}" alt="${escapeHtml(it.name)}">
                      <div class="shopee-item-info">
                        <div class="shopee-item-name">${escapeHtml(it.name)}</div>
                        <div class="shopee-item-sub">Phân loại: ${escapeHtml(variation)}</div>
                        <div class="shopee-item-sub">x${it.qty || 1}</div>
                      </div>
                      <div class="shopee-item-price">${formatVND(unitPrice)}</div>
                    </div>
                  `;
                })
                .join('');

              return `
                <div class="shopee-order-card">
                  <div class="shopee-order-head">
                    <div class="shopee-shop-left">
                      <span class="shopee-mall-badge">Yêu thích+</span>
                      <strong>OSCAL GEAR Official</strong>
                      <button type="button" class="shopee-mini-btn" data-shopee-chat>Chat</button>
                      <button type="button" class="shopee-mini-btn" data-shopee-shop>Xem Shop</button>
                    </div>
                    <div class="shopee-ship-right">
                      <span class="shopee-ship-text">${escapeHtml(statusLabel)}</span>
                      <span style="color:var(--border-strong);">|</span>
                      <span class="shopee-status-caps">${escapeHtml(statusCaps)}</span>
                    </div>
                  </div>
                  ${itemsHtml}
                  <div class="shopee-order-foot">
                    <div class="shopee-total-row">
                      <span>Thành tiền:</span>
                      <span class="shopee-total-amount">${formatVND(o.total || 0)}</span>
                    </div>
                    <div class="shopee-actions-bar">
                      <div style="font-size:0.78rem;color:var(--text-muted);">
                        Mã đơn <strong>#${escapeHtml(o.orderCode)}</strong> • ${escapeHtml(o.createdAt || '')}
                      </div>
                      <div style="display:flex;gap:8px;flex-wrap:wrap;">
                        ${
                          bucket === 'rate'
                            ? `
                              ${
                                o.rated
                                  ? '<span class="admin-badge success">Đã đánh giá &#9733;</span>'
                                  : `<button type="button" class="shopee-btn-primary" data-lookup-rate-open="${escapeHtml(o.orderCode)}">Đánh giá</button>`
                              }
                              ${
                                o.returnRequested
                                  ? '<span class="admin-badge danger">Đã gửi yêu cầu trả hàng</span>'
                                  : `<button type="button" class="shopee-btn-outline" style="color:var(--status-danger);border-color:rgba(220,38,38,0.4);" data-lookup-return-req="${escapeHtml(o.orderCode)}">Yêu cầu trả hàng</button>`
                              }
                            `
                            : (bucket === 'confirm' || bucket === 'pickup')
                              ? o.cancelRequested
                                ? '<span class="admin-badge danger">Đã gửi yêu cầu hủy đơn</span>'
                                : `<button type="button" class="shopee-btn-outline" style="color:var(--status-danger);border-color:rgba(220,38,38,0.4);" data-lookup-cancel-req="${escapeHtml(o.orderCode)}">Yêu cầu hủy đơn</button>`
                              : ''
                        }
                        <button type="button" class="shopee-btn-outline" data-shopee-feedback>Liên hệ Shop</button>
                        <button type="button" class="shopee-btn-outline" data-lookup-rebuy="${escapeHtml(o.orderCode)}">Mua lại</button>
                      </div>
                    </div>
                    ${
                      bucket === 'rate' && !o.rated
                        ? `<form class="lookup-rate-form" data-rate-order="${escapeHtml(o.orderCode)}" hidden style="margin-top:12px;padding-top:12px;border-top:1px solid var(--border-subtle);display:grid;gap:8px;">
                            <div style="display:flex;gap:8px;align-items:center;">
                              <label style="font-size:0.82rem;font-weight:700;">Số sao:</label>
                              <select name="rating" class="admin-inline-select">
                                <option value="5">5★ Tuyệt vời</option>
                                <option value="4">4★ Hài lòng</option>
                                <option value="3">3★ Bình thường</option>
                                <option value="2">2★ Chưa tốt</option>
                                <option value="1">1★ Kém</option>
                              </select>
                            </div>
                            <textarea name="message" rows="2" required class="admin-inline-input" placeholder="Chia sẻ cảm nhận về sản phẩm..." style="width:100%;"></textarea>
                            <div><button type="submit" class="shopee-btn-primary">Gửi đánh giá</button></div>
                          </form>`
                        : ''
                    }
                  </div>
                </div>
              `;
            })
            .join('')}`;
        }
      }

      this.lookupResult.querySelectorAll('[data-lookup-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.lookupStatusTab = btn.dataset.lookupTab;
          this.renderLookupResults(this.lookupQuery?.value || '');
        });
      });

      this.lookupResult.querySelectorAll('[data-shopee-chat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.toggleLookupModal(false);
          document.getElementById('open-chat-panel-btn')?.click();
        });
      });

      this.lookupResult.querySelectorAll('[data-shopee-feedback]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.toggleLookupModal(false);
          document.getElementById('open-feedback-from-faq-btn')?.click();
        });
      });

      this.lookupResult.querySelectorAll('[data-shopee-shop]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.toggleLookupModal(false);
          const p = window.location.pathname || '';
          const isHome = p.endsWith('/index.html') || p === '/' || (!p.includes('/products/') && !p.includes('/news/') && !p.includes('admin.html') && !p.includes('article.html'));
          if (isHome) {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          } else {
            this.navigateSmooth(`${this.assetPrefix}index.html`, 'Đang về trang chủ OSCAL GEAR...');
          }
        });
      });

      this.lookupResult.querySelectorAll('[data-lookup-cancel-req]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const code = btn.dataset.lookupCancelReq;
          const list = this.loadOrders();
          const target = list.find((item) => item.orderCode === code);
          if (!target) return;
          target.cancelRequested = true;
          target.cancelRequestedAt = new Date().toLocaleString('vi-VN');
          try { localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(list)); } catch {}
          this.scheduleStoreDataSync('merge');
          this.showToast(`Đã gửi yêu cầu hủy đơn #${code} tới Quản trị!`);
          this.renderLookupResults(this.lookupQuery?.value || '');
        });
      });

      this.lookupResult.querySelectorAll('[data-lookup-return-req]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const code = btn.dataset.lookupReturnReq;
          const list = this.loadOrders();
          const target = list.find((item) => item.orderCode === code);
          if (!target) return;
          target.returnRequested = true;
          target.returnRequestedAt = new Date().toLocaleString('vi-VN');
          try { localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(list)); } catch {}
          this.scheduleStoreDataSync('merge');
          this.showToast(`Đã gửi yêu cầu trả hàng cho đơn #${code} tới Quản trị!`);
          this.renderLookupResults(this.lookupQuery?.value || '');
        });
      });

      this.lookupResult.querySelectorAll('[data-lookup-rebuy]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const code = btn.dataset.lookupRebuy;
          const list = this.loadOrders();
          const target = list.find((item) => item.orderCode === code);
          if (!target) return;
          (target.items || []).forEach((it) => {
            if (it.id && PRODUCTS[it.id]) {
              this.addToCart(it.id, it.color || PRODUCTS[it.id].defaultColor || 'Đen', it.qty || 1);
            }
          });
          this.toggleLookupModal(false);
          this.openCartDrawer?.();
        });
      });

      this.lookupResult.querySelectorAll('[data-lookup-rate-open]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const code = btn.dataset.lookupRateOpen;
          const form = this.lookupResult.querySelector(`.lookup-rate-form[data-rate-order="${code}"]`);
          if (form) form.hidden = !form.hidden;
        });
      });

      this.lookupResult.querySelectorAll('.lookup-rate-form').forEach((form) => {
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const code = form.dataset.rateOrder;
          const fd = new FormData(form);
          const rating = Number(fd.get('rating') || 5);
          const message = String(fd.get('message') || '').trim();
          if (!message) return;
          const list = this.loadOrders();
          const target = list.find((item) => item.orderCode === code);
          if (target) {
            target.rated = true;
            try { localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(list)); } catch {}
            this.scheduleStoreDataSync('merge');
          }
          const fbs = this.loadFeedbacks();
          fbs.unshift({
            code: `DG-${code}`,
            rating,
            topic: `Đánh giá đơn #${code}`,
            message,
            customerName: target?.name || 'Khách hàng',
            contact: target?.phone || '',
            accountUsername: this.currentUser?.username || '',
            createdAt: new Date().toLocaleString('vi-VN'),
            resolved: false,
          });
          try { localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(fbs.slice(0, 50))); } catch {}
          this.showToast('Cảm ơn bạn đã đánh giá đơn hàng!');
          this.renderLookupResults(this.lookupQuery?.value || '');
        });
      });
    }

    toggleConsultHistoryModal(open) {
      const wasOpen = this.consultHistoryModal?.classList.contains('open');
      if (open) this.consultOpener = document.activeElement;
      if (!open) { clearTimeout(this.consultHistoryTimer); this.headerHistoryOnly = false; }
      if (open || wasOpen) this.showConsultForm?.(false);
      this.consultHistoryModal?.classList.toggle('open', open);
      this.drawerBackdrop?.classList.toggle('open', open);
      this.consultHistoryModal?.setAttribute('aria-hidden', String(!open));
      if (open) document.getElementById('new-consult')?.focus();
      else if (wasOpen) this.consultOpener?.focus();
      this.drawerBackdrop?.setAttribute('aria-hidden', String(!open));
    }

    loadConsults() {
      try {
        const raw = localStorage.getItem(CONSULT_STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
      } catch {
        return [];
      }
    }

    saveConsult(entry) {
      try {
        const list = this.loadConsults();
        list.unshift(entry);
        localStorage.setItem(CONSULT_STORAGE_KEY, JSON.stringify(list.slice(0, 20)));
        this.scheduleStoreDataSync('merge');
        return true;
      } catch {
        // Ignore storage quota errors
      }
    }

    consultStatus(entry) {
      return entry.resolved ? 'done' : 'processing';
    }

    updateConsultCount(count) {
      if (!this.consultHistoryCount) return;
      let resolvedCount = count;
      if (typeof resolvedCount !== 'number') {
        const username = this.currentUser?.username;
        if (!username && !this.isAdmin()) {
          resolvedCount = 0;
        } else {
          const all = [...this.loadConsults(), ...this.loadFeedbacks()];
          resolvedCount = this.isAdmin()
            ? all.length
            : all.filter((item) => item.accountUsername === username).length;
        }
      }
      this.consultHistoryCount.textContent = String(resolvedCount);
      this.consultHistoryCount.hidden = resolvedCount === 0;
    }

    renderConsultHistory() {
      if (!this.consultHistoryList) return;
      clearTimeout(this.consultHistoryTimer);
      const consults = this.loadConsults().map((c) => ({ ...c, _kind: 'consult' }));
      const feedbacks = this.loadFeedbacks().map((f) => ({
        ...f,
        _kind: 'feedback',
        name: f.customerName || f.contact || 'Khách ghé thăm',
        createdAtText: f.createdAt || '',
      }));

      const currentUsername = this.currentUser?.username;
      if (!currentUsername && !this.isAdmin()) {
        this.updateConsultCount(0);
        this.consultHistoryList.innerHTML = `
          <div class="consult-history-empty" style="display:flex;flex-direction:column;align-items:center;gap:10px;padding:18px 12px;">
            <div>Vui lòng đăng nhập tài khoản để lưu và xem lịch sử yêu cầu tư vấn của bạn.</div>
            <button type="button" id="consult-login-prompt-btn" class="btn btn-primary" style="padding:8px 16px;font-size:0.86rem;">Đăng nhập ngay</button>
          </div>
        `;
        document.getElementById('consult-login-prompt-btn')?.addEventListener('click', () => {
          this.toggleConsultHistoryModal(false);
          this.toggleAuthModal(true);
        });
        return;
      }

      const allItems = (this.headerHistoryOnly ? consults : [...consults, ...feedbacks]).filter((item) => {
        if (this.isAdmin()) return true;
        return item.accountUsername === currentUsername;
      });

      this.updateConsultCount(allItems.length);
      if (allItems.length === 0) {
        this.consultHistoryList.innerHTML =
          '<div class="consult-history-empty">Bạn chưa có yêu cầu tư vấn nào.</div>';
        return;
      }

      this.consultHistoryList.innerHTML = allItems
        .map((item, idx) => {
          const status = this.consultStatus(item);
          const hasReply = Boolean(item.adminReply && item.adminReply.trim());
          const replyId = `consult-admin-reply-${idx}`;
          const metaLabel =
            item._kind === 'feedback'
              ? `Đánh giá: <strong>${item.rating || 5}★</strong> • Tài khoản: <strong>${escapeHtml(item.accountUsername || 'Khách vãng lai')}</strong>`
              : `Người gửi: <strong>${escapeHtml(item.name)}</strong> • ${escapeHtml(item.contact || '')} • Tài khoản: <strong>${escapeHtml(item.accountUsername || 'Khách vãng lai')}</strong>`;
          return `
          <div class="consult-history-item">
            <div class="consult-history-item-head">
              <span class="consult-history-code">#${escapeHtml(item.code)} ${item._kind === 'feedback' ? '(Feedback)' : '(Tư vấn)'}</span>
              <span class="consult-status-badge ${status}">${status === 'done' ? 'Đã xử lý thành công' : 'Chờ Admin xử lý'}</span>
            </div>
            <div class="consult-history-row">${metaLabel}</div>
            <div class="consult-history-row">Chủ đề: <strong>${escapeHtml(item.topic)}</strong></div>
            <div class="consult-history-message">${escapeHtml(item.message)}</div>
            <div style="margin-top:8px;display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <button type="button" class="admin-action-btn ${hasReply ? 'approve' : ''}" data-open-admin-reply="${idx}">
                ${hasReply ? 'Xem phản hồi của Admin (Có tin nhắn mới)' : 'Xem phản hồi của Admin'}
              </button>
            </div>
            <div class="consult-history-row consult-history-time" style="margin-top:8px;">Gửi lúc: ${escapeHtml(item.createdAtText || '')}</div>
          </div>
        `;
        })
        .join('');

      this.consultHistoryList.querySelectorAll('[data-open-admin-reply]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.openAdminReply);
          const item = allItems[idx];
          if (item) this.openConsultReplyModal(item);
        });
      });
    }

    toggleConsultReplyModal(open) {
      if (!this.consultReplyModal) return;
      this.consultReplyModal.classList.toggle('open', open);
      this.consultReplyModal.setAttribute('aria-hidden', String(!open));
      if (open) {
        this.closeConsultReplyBtn?.focus();
      }
    }

    openConsultReplyModal(item) {
      if (!this.consultReplyModal || !this.consultReplyBody) return;
      const status = this.consultStatus(item);
      const hasReply = Boolean(item.adminReply && item.adminReply.trim());
      const kindLabel = item._kind === 'feedback' ? 'Feedback' : 'Tư vấn';
      this.consultReplyBody.innerHTML = `
        <table style="width:100%;border-collapse:collapse;font-size:0.88rem;margin-bottom:14px;">
          <tbody>
            <tr style="border-bottom:1px solid var(--border-subtle);">
              <td style="padding:8px 6px;color:var(--text-muted);width:125px;font-weight:600;">Mã yêu cầu</td>
              <td style="padding:8px 6px;font-weight:800;color:var(--pink);">#${escapeHtml(item.code)} (${kindLabel})</td>
            </tr>
            <tr style="border-bottom:1px solid var(--border-subtle);">
              <td style="padding:8px 6px;color:var(--text-muted);font-weight:600;">Trạng thái</td>
              <td style="padding:8px 6px;">
                <span class="consult-status-badge ${status}">${status === 'done' ? 'Đã xử lý thành công' : 'Chờ Admin xử lý'}</span>
              </td>
            </tr>
            <tr style="border-bottom:1px solid var(--border-subtle);">
              <td style="padding:8px 6px;color:var(--text-muted);font-weight:600;">Chủ đề</td>
              <td style="padding:8px 6px;font-weight:600;">${escapeHtml(item.topic || 'Tư vấn chung')}</td>
            </tr>
            <tr style="border-bottom:1px solid var(--border-subtle);">
              <td style="padding:8px 6px;color:var(--text-muted);font-weight:600;">Nội dung gửi</td>
              <td style="padding:8px 6px;color:var(--text-main);">${escapeHtml(item.message || '')}</td>
            </tr>
            <tr>
              <td style="padding:8px 6px;color:var(--text-muted);font-weight:600;">Gửi lúc</td>
              <td style="padding:8px 6px;color:var(--text-muted);">${escapeHtml(item.createdAtText || '')}</td>
            </tr>
          </tbody>
        </table>
        <div style="padding:12px 14px;border-radius:10px;background:var(--bg-surface);border:1px solid ${hasReply ? 'var(--pink)' : 'var(--border-strong)'};margin-bottom:14px;">
          ${
            hasReply
              ? `<div style="font-weight:700;color:var(--pink);margin-bottom:6px;">Phản hồi từ Admin (oscalhaune)${item.adminRepliedAt ? ` • ${escapeHtml(item.adminRepliedAt)}` : ''}:</div>
                 <div style="color:var(--text-main);line-height:1.55;white-space:pre-wrap;">${escapeHtml(item.adminReply)}</div>`
              : `<div style="color:var(--text-muted);">Yêu cầu đang chờ Admin (oscalhaune) kiểm tra và phản hồi.</div>`
          }
        </div>
        <div style="display:flex;justify-content:flex-end;">
          <button type="button" class="btn btn-primary" id="consult-reply-done-btn">Đóng</button>
        </div>
      `;
      document.getElementById('consult-reply-done-btn')?.addEventListener('click', () => {
        this.toggleConsultReplyModal(false);
      });
      this.toggleConsultReplyModal(true);
    }

    showToast(message) {
      if (!this.toastEl) return;
      const item = document.createElement('div');
      item.className = 'toast-item';
      item.textContent = message;
      this.toastEl.appendChild(item);

      while (this.toastEl.children.length > 5) {
        this.toastEl.firstElementChild?.remove();
      }

      requestAnimationFrame(() => {
        item.classList.add('show');
      });

      setTimeout(() => {
        item.classList.remove('show');
        setTimeout(() => {
          item.remove();
        }, 220);
      }, 2000);
    }

    mountChatWidget() {
      if (document.getElementById('oscal-chatbox')) return;

      const faqChipsHtml = FAQS.map(
        (faq) => `
          <button type="button" class="chat-faq-chip" data-chat-faq="${faq.id}">
            ${faq.question}
          </button>
        `
      ).join('');

      const widgetHtml = `
        <div id="contact-hub-menu" class="contact-hub-menu" role="menu" aria-label="Kênh liên hệ OSCAL GEAR" aria-hidden="true">
          <button id="open-chat-panel-btn" type="button" class="contact-hub-item" role="menuitem">
            <span class="contact-hub-icon contact-hub-icon-chat" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
            </span>
            <span>Hỏi đáp &amp; Phản hồi</span>
          </button>
          <a href="https://zalo.me/0398314350" target="_blank" rel="noopener noreferrer" class="contact-hub-item" role="menuitem">
            <span class="contact-hub-icon contact-hub-icon-zalo" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><text x="12" y="15.2" text-anchor="middle" fill="currentColor" font-family="Arial, sans-serif" font-size="8.5" font-weight="800">Zalo</text></svg>
            </span>
            <span>Liên hệ Zalo</span>
          </a>
          <a href="https://www.facebook.com/share/1ACUbJJwEr/?mibextid=wwXIfr" target="_blank" rel="noopener noreferrer" class="contact-hub-item" role="menuitem">
            <span class="contact-hub-icon contact-hub-icon-fb" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z"/></svg>
            </span>
            <span>Liên hệ Facebook</span>
          </a>
        </div>

        <button id="chat-fab-btn" class="chat-fab" type="button" aria-expanded="false" aria-controls="contact-hub-menu">
          <span>Liên hệ</span>
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M3 18v-6a9 9 0 0 1 18 0v6"/>
            <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/>
          </svg>
        </button>

        <section id="oscal-chatbox" class="chat-panel" role="dialog" aria-label="Hỗ trợ &amp; Phản hồi khách hàng" aria-hidden="true">
          <div class="chat-header">
            <div class="chat-header-title">
              <div class="chat-avatar" aria-hidden="true">OS</div>
              <div>
                <h2>OSCAL GEAR Hỗ trợ</h2>
                <div class="chat-status">● Trả lời tự động &amp; Nhận phản hồi</div>
              </div>
            </div>
            <div class="chat-header-actions">
              <button id="chat-close-btn" class="chat-icon-btn" type="button" aria-label="Đóng hộp chat">&times;</button>
            </div>
          </div>

          <div class="chat-mode-bar" role="tablist" aria-label="Chế độ chat">
            <button type="button" class="chat-mode-tab active" data-chat-tab="qa" role="tab" aria-selected="true">Hỏi đáp (Gợi ý FAQ)</button>
            <button type="button" class="chat-mode-tab" data-chat-tab="feedback" role="tab" aria-selected="false">Gửi phản hồi</button>
          </div>

          <div id="chat-qa-view" style="display:flex;flex-direction:column;flex:1;min-height:0;">
            <div id="chat-messages" class="chat-messages" aria-live="polite">
              <div class="chat-msg bot">
                Xin chào! Bạn cần tư vấn thiết bị Xanh Pastel – Trắng, Đen – Hồng Pastel hay bảo hành? Chọn nhanh <strong>câu hỏi thường gặp</strong> bên dưới hoặc nhập câu hỏi / phản hồi của bạn nhé!
              </div>
            </div>

            <div id="chat-faq-section" class="chat-faq-section">
              <div class="chat-faq-heading">
                <span>Gợi ý từ Câu hỏi thường gặp (${FAQS.length})</span>
                <button id="chat-faq-toggle" type="button" style="color:var(--text-muted);font-size:0.72rem;font-weight:700;">Thu gọn</button>
              </div>
              <div id="chat-faq-chips" class="chat-faq-chips">
                ${faqChipsHtml}
              </div>
            </div>

            <form id="chat-qa-form" class="chat-composer" novalidate>
              <label for="chat-qa-input" class="sr-only">Nhập câu hỏi hoặc phản hồi nhanh</label>
              <input id="chat-qa-input" type="text" placeholder="Hỏi về sản phẩm, giá, bảo hành..." autocomplete="off">
              <button type="submit" class="chat-send-btn">Gửi</button>
            </form>
          </div>

          <div id="chat-feedback-view" class="chat-feedback-pane" hidden>
            <p style="font-size:0.83rem;color:var(--text-body);">
              Ý kiến của bạn giúp OSCAL GEAR cải thiện sản phẩm và dịch vụ tốt hơn. Đánh giá &amp; phản hồi được lưu trực tiếp cho đội ngũ CSKH.
            </p>
            <form id="chat-feedback-form" novalidate style="display:grid;gap:10px;">
              <div>
                <div style="font-size:0.78rem;font-weight:700;color:var(--text-body);margin-bottom:5px;">Đánh giá trải nghiệm:</div>
                <div class="chat-stars" id="chat-stars">
                  <button type="button" class="chat-star-btn" data-rating="3">3★</button>
                  <button type="button" class="chat-star-btn" data-rating="4">4★</button>
                  <button type="button" class="chat-star-btn active" data-rating="5">5★ Tuyệt vời</button>
                </div>
              </div>
              <div class="form-field">
                <label for="fb-topic">Chủ đề phản hồi</label>
                <select id="fb-topic" name="topic">
                  <option value="Tư vấn sản phẩm & Cấu hình">Tư vấn sản phẩm &amp; Cấu hình</option>
                  <option value="Chất lượng thiết bị Oscal">Chất lượng thiết bị Oscal</option>
                  <option value="Giao hàng hỏa tốc & Bảo hành">Giao hàng hỏa tốc &amp; Bảo hành</option>
                  <option value="Góp ý giao diện & Nội dung web">Góp ý giao diện &amp; Nội dung web</option>
                </select>
              </div>
              <div class="form-field">
                <label for="fb-contact">Tên hoặc SĐT/Email liên hệ (không bắt buộc)</label>
                <input id="fb-contact" name="contact" type="text" placeholder="VD: Minh • 09xx xxx xxx">
              </div>
              <div class="form-field">
                <label for="fb-message">Nội dung phản hồi *</label>
                <textarea id="fb-message" name="message" required placeholder="Nhập góp ý, trải nghiệm hoặc yêu cầu hỗ trợ của bạn..."></textarea>
              </div>
              <p id="fb-error" class="form-error" style="margin-top:0;" hidden></p>
              <button type="submit" class="btn btn-primary" style="width:100%;">Gửi phản hồi cho OSCAL GEAR</button>
            </form>
            <div id="chat-fb-history" class="chat-fb-history"></div>
          </div>
        </section>
      `;

      document.body.insertAdjacentHTML('beforeend', widgetHtml);

      this.chatFabBtn = document.getElementById('chat-fab-btn');
      this.contactHubMenu = document.getElementById('contact-hub-menu');
      this.openChatPanelBtn = document.getElementById('open-chat-panel-btn');
      this.chatPanel = document.getElementById('oscal-chatbox');
      this.chatCloseBtn = document.getElementById('chat-close-btn');
      this.chatTabs = this.chatPanel.querySelectorAll('[data-chat-tab]');
      this.chatQaView = document.getElementById('chat-qa-view');
      this.chatFeedbackView = document.getElementById('chat-feedback-view');
      this.chatMessages = document.getElementById('chat-messages');
      this.chatFaqChips = document.getElementById('chat-faq-chips');
      this.chatFaqToggle = document.getElementById('chat-faq-toggle');
      this.chatQaForm = document.getElementById('chat-qa-form');
      this.chatQaInput = document.getElementById('chat-qa-input');
      this.chatFeedbackForm = document.getElementById('chat-feedback-form');
      this.chatFeedbackHistory = document.getElementById('chat-fb-history');
      this.selectedFeedbackRating = 5;

      const toggleContactHub = (open) => {
        if (!this.contactHubMenu || !this.chatFabBtn) return;
        this.contactHubMenu.classList.toggle('open', open);
        this.contactHubMenu.setAttribute('aria-hidden', String(!open));
        this.chatFabBtn.setAttribute('aria-expanded', String(open));
      };

      this.chatFabBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (this.chatPanel.classList.contains('open')) {
          this.toggleChatbox(false);
          toggleContactHub(true);
          return;
        }
        const isMenuOpen = this.contactHubMenu.classList.contains('open');
        toggleContactHub(!isMenuOpen);
      });

      const switchChatTab = (mode) => {
        this.chatTabs.forEach((t) => {
          const active = t.dataset.chatTab === mode;
          t.classList.toggle('active', active);
          t.setAttribute('aria-selected', String(active));
        });
        this.chatQaView.hidden = mode !== 'qa';
        this.chatFeedbackView.hidden = mode !== 'feedback';
        if (mode === 'feedback') {
          this.renderFeedbackHistory();
        }
      };

      document.dispatchEvent(new CustomEvent('oscal:bind-support', {
        detail: { app: this, toggleContactHub }
      }));

      this.openChatPanelBtn?.addEventListener('click', () => {
        toggleContactHub(false);
        switchChatTab('qa');
        this.toggleChatbox(true);
      });

      document.getElementById('open-feedback-from-faq-btn')?.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleContactHub(false);
        switchChatTab('feedback');
        this.toggleChatbox(true);
        document.getElementById('chat-fb-name')?.focus();
      });

      document.addEventListener('click', (e) => {
        if (this.contactHubMenu?.classList.contains('open') && !this.contactHubMenu.contains(e.target) && !this.chatFabBtn.contains(e.target)) {
          toggleContactHub(false);
        }
      });

      this.chatCloseBtn.addEventListener('click', () => this.toggleChatbox(false));

      this.chatTabs.forEach((tab) => {
        tab.addEventListener('click', () => {
          switchChatTab(tab.dataset.chatTab);
        });
      });

      this.chatFaqToggle.addEventListener('click', () => {
        const collapsed = this.chatFaqChips.hidden;
        this.chatFaqChips.hidden = !collapsed;
        this.chatFaqToggle.textContent = collapsed ? 'Thu gọn' : 'Hiện gợi ý';
      });

      this.chatFaqChips.addEventListener('click', (e) => {
        const chip = e.target.closest('[data-chat-faq]');
        if (!chip || this.isChatThinking) return;
        const faq = FAQS.find((f) => f.id === chip.dataset.chatFaq);
        if (!faq) return;
        this.appendChatMessage('user', faq.question);
        this.replyWithThinkingDelay(() => ({ text: faq.answer, link: faq.link }));
      });

      this.chatQaForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (this.isChatThinking) return;
        const text = this.chatQaInput.value.trim();
        if (!text) return;
        this.chatQaInput.value = '';
        this.appendChatMessage('user', text);
        this.replyWithThinkingDelay(() => this.buildReplyForUserMessage(text));
      });

      this.chatPanel.querySelectorAll('[data-rating]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.selectedFeedbackRating = Number(btn.dataset.rating || 5);
          this.chatPanel.querySelectorAll('[data-rating]').forEach((b) => {
            b.classList.toggle('active', b === btn);
          });
        });
      });

      this.chatFeedbackForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(this.chatFeedbackForm);
        const topic = String(fd.get('topic') || 'Góp ý');
        const contact = String(fd.get('contact') || '').trim();
        const message = String(fd.get('message') || '').trim();
        const err = document.getElementById('fb-error');

        if (message.length < 5) {
          if (err) {
            err.textContent = 'Vui lòng nhập nội dung phản hồi tối thiểu 5 ký tự.';
            err.hidden = false;
          }
          return;
        }
        if (err) err.hidden = true;

        const code = `FB-${Math.floor(100000 + Math.random() * 900000)}`;
        this.saveFeedback({
          code,
          rating: this.selectedFeedbackRating,
          topic,
          customerName: this.currentUser?.username || contact || 'Khách ghé thăm',
          accountUsername: this.currentUser ? this.currentUser.username : 'Khách vãng lai',
          contact: contact || 'Khách ghé thăm',
          message,
          resolved: false,
          adminReply: '',
          adminRepliedAt: '',
          createdAt: new Date().toLocaleString('vi-VN'),
        });

        this.chatFeedbackForm.reset();
        this.renderFeedbackHistory();
        this.renderConsultHistory();
        this.showToast(`Đã gửi phản hồi #${code}. Cảm ơn bạn!`);
      });

      document.addEventListener('click', (e) => {
        const actionBtn = e.target.closest('[data-chat-action]');
        if (!actionBtn) return;
        const act = actionBtn.dataset.chatAction;
        if (act === 'lookup') {
          this.toggleChatbox(false);
          this.toggleLookupModal(true);
          this.renderLookupResults('');
        } else if (act === 'cart') {
          this.toggleChatbox(false);
          this.toggleCart(true);
        }
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && this.chatPanel?.classList.contains('open')) {
          this.toggleChatbox(false);
        }
      });
    }

    toggleChatbox(open) {
      if (!this.chatPanel || !this.chatFabBtn) return;
      this.chatPanel.classList.toggle('open', open);
      this.chatPanel.setAttribute('aria-hidden', String(!open));
      this.chatFabBtn.setAttribute('aria-expanded', String(open));
      if (open && !this.chatQaView.hidden) {
        this.chatQaInput?.focus();
      }
    }

    populateChatBubble(bubble, text, linkObj) {
      bubble.className = 'chat-msg bot';
      bubble.textContent = text;

      if (linkObj) {
        if (linkObj.action) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'chat-msg-link';
          btn.dataset.chatAction = linkObj.action;
          btn.textContent = `${linkObj.label} →`;
          bubble.appendChild(document.createElement('br'));
          bubble.appendChild(btn);
        } else if (linkObj.href) {
          const a = document.createElement('a');
          a.className = 'chat-msg-link';
          a.href = `${this.assetPrefix}${linkObj.href}`;
          a.textContent = `${linkObj.label} →`;
          bubble.appendChild(document.createElement('br'));
          bubble.appendChild(a);
        }
      }
    }

    appendChatMessage(sender, text, linkObj) {
      if (!this.chatMessages) return;
      const bubble = document.createElement('div');
      bubble.className = `chat-msg ${sender}`;
      if (sender === 'bot') {
        this.populateChatBubble(bubble, text, linkObj);
      } else {
        bubble.textContent = text;
      }

      this.chatMessages.appendChild(bubble);
      this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
      return bubble;
    }

    setChatChipsDisabled(disabled) {
      if (!this.chatFaqChips) return;
      this.chatFaqChips.querySelectorAll('.chat-faq-chip').forEach((chip) => {
        chip.disabled = disabled;
      });
    }

    replyWithThinkingDelay(buildReplyFn) {
      if (!this.chatMessages) return;
      this.isChatThinking = true;
      this.setChatChipsDisabled(true);

      const thinkingBubble = document.createElement('div');
      thinkingBubble.className = 'chat-msg bot chat-thinking';
      thinkingBubble.innerHTML =
        '<span class="thinking-label">Đang suy nghĩ</span><span class="thinking-dots" aria-hidden="true"><span></span><span></span><span></span></span>';
      this.chatMessages.appendChild(thinkingBubble);
      this.chatMessages.scrollTop = this.chatMessages.scrollHeight;

      const delayMs = 2300 + Math.floor(Math.random() * 600);
      clearTimeout(this.chatThinkTimer);
      this.chatThinkTimer = setTimeout(() => {
        const reply = buildReplyFn();
        this.populateChatBubble(thinkingBubble, reply.text, reply.link);
        this.isChatThinking = false;
        this.setChatChipsDisabled(false);
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
      }, delayMs);
    }

    buildReplyForUserMessage(rawText) {
      const q = rawText.toLowerCase();

      // Match products by name or SKU
      const matchedProduct = Object.values(PRODUCTS).find(
        (p) => q.includes(p.name.toLowerCase()) || q.includes(p.id.replace(/-/g, ' ')) || q.includes(p.sku.toLowerCase())
      );
      if (matchedProduct) {
        return {
          text: `${matchedProduct.name} (${matchedProduct.sku}) đang có giá niêm yết ${formatVND(matchedProduct.price)} (đã gồm VAT), màu tiêu biểu: ${matchedProduct.defaultColor}. Hỗ trợ giao hỏa tốc 2h & 1 đổi 1 trong 30 ngày.`,
          link: { label: 'Xem sản phẩm', href: matchedProduct.url || 'index.html#catalog' },
        };
      }

      // Match FAQ keywords
      const keywordRules = [
        { keys: ['màu', 'hồng', 'pastel', 'đen', 'sakura'], faqId: 'colors' },
        { keys: ['giao', 'ship', 'hỏa tốc', 'bảo hành', 'đổi', 'serial'], faqId: 'shipping-warranty' },
        { keys: ['burn', 'oled', 'lưu ảnh', '360hz', '240hz', 'ultrawide'], faqId: 'oled-burnin' },
        { keys: ['chuột', 'viper', 'aero', 'ergo', '39g', '49g', '8000hz'], faqId: 'mouse-choice' },
        { keys: ['phím', 'rapid', 'hall effect', 'socd', 'apex', 'studio 98'], faqId: 'hall-effect-esports' },
        { keys: ['phần mềm', 'driver', 'mac', 'ps5', 'cài'], faqId: 'driver-os' },
        { keys: ['showroom', 'địa chỉ', 'long bình', 'đồng nai', 'khu phố 2', '289c/5', 'hotline', '0398314350', 'email', 'vat', 'trả góp'], faqId: 'showroom-vat' },
        { keys: ['giảm giá', 'mã', 'coupon', 'combo', 'oscal10', 'esports200'], faqId: 'combo-coupon' },
      ];

      const matchedRule = keywordRules.find((r) => r.keys.some((k) => q.includes(k)));
      if (matchedRule) {
        const faq = FAQS.find((f) => f.id === matchedRule.faqId);
        if (faq) {
          return { text: faq.answer, link: faq.link };
        }
      }

      // Save general message/feedback automatically so user feedback is never lost
      const code = `FB-${Math.floor(100000 + Math.random() * 900000)}`;
      this.saveFeedback({
        code,
        rating: 5,
        topic: 'Tin nhắn từ Chatbox',
        customerName: this.currentUser?.username || 'Khách chat trực tiếp',
        accountUsername: this.currentUser ? this.currentUser.username : 'Khách vãng lai',
        contact: 'Khách chat trực tiếp',
        message: rawText,
        resolved: false,
        adminReply: '',
        adminRepliedAt: '',
        createdAt: new Date().toLocaleString('vi-VN'),
      });
      return {
        text: `OSCAL GEAR đã ghi nhận câu hỏi/phản hồi của bạn (#${code}). Bạn có thể bấm các câu hỏi thường gặp phía dưới để xem giải đáp ngay hoặc gọi Hotline 0398314350 (8:30–9:30) / Email oscalhaune1904@gmail.com.`,
      };
    }

    loadFeedbacks() {
      try {
        const raw = localStorage.getItem(FEEDBACK_STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
      } catch {
        return [];
      }
    }

    saveFeedback(entry) {
      try {
        const list = this.loadFeedbacks();
        list.unshift(entry);
        localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(list.slice(0, 20)));
      } catch {
        // Ignore storage quota errors
      }
    }

    renderFeedbackHistory() {
      if (!this.chatFeedbackHistory) return;
      const list = this.loadFeedbacks();
      if (list.length === 0) {
        this.chatFeedbackHistory.innerHTML = '';
        return;
      }
      this.chatFeedbackHistory.innerHTML = `
        <div style="font-size:0.75rem;font-weight:700;color:var(--pink);margin-top:4px;">Phản hồi bạn đã gửi (${list.length}):</div>
        ${list
          .slice(0, 3)
          .map(
            (fb) => `
            <div class="chat-fb-item">
              <div style="display:flex;justify-content:space-between;gap:6px;margin-bottom:3px;">
                <strong style="color:var(--pink);">#${escapeHtml(fb.code)} • ${fb.rating}★</strong>
                <span style="color:var(--text-muted);">${escapeHtml(fb.createdAt)}</span>
              </div>
              <div style="font-weight:600;color:var(--text-main);">${escapeHtml(fb.topic)}</div>
              <div>${escapeHtml(fb.message)}</div>
            </div>
          `
          )
          .join('')}
      `;
    }

    loadUsers() {
      try {
        const raw = localStorage.getItem(USERS_STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
      } catch {
        return [];
      }
    }

    saveUsers(users) {
      try {
        localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
        if (!this._isCloudPulling) {
          this.scheduleStoreDataSync(document.getElementById('admin-page-root') ? 'replace' : 'merge');
        }
      } catch {
        // Ignore storage quota errors
      }
    }

    ensureDefaultAdminUser() {
      const users = this.loadUsers();
      const idx = users.findIndex((u) => u.username.toLowerCase() === ADMIN_USERNAME);
      if (idx === -1) {
        users.unshift({
          username: ADMIN_USERNAME,
          password: 'Oscalhaune1904@',
          contact: 'oscalhaune1904@gmail.com',
          role: 'admin',
          banned: false,
          cart: [],
          createdAt: '21/12/2026',
        });
        this.saveUsers(users);
      } else {
        users[idx].role = 'admin';
        users[idx].banned = false;
        if (!users[idx].password) {
          users[idx].password = 'Oscalhaune1904@';
        }
        this.saveUsers(users);
      }
    }

    loadCurrentUser() {
      try {
        const sessionUsername = localStorage.getItem(SESSION_STORAGE_KEY);
        if (!sessionUsername) return null;
        const users = this.loadUsers();
        const found = users.find((u) => u.username === sessionUsername);
        if (!found || found.banned) {
          localStorage.removeItem(SESSION_STORAGE_KEY);
          return null;
        }
        return found;
      } catch {
        return null;
      }
    }

    loadAdminSession() {
      try { sessionStorage.removeItem(ADMIN_SESSION_STORAGE_KEY); } catch {}
      return this.adminUnlocked ? { username: ADMIN_USERNAME, role: 'admin' } : null;
    }

    getAdminPin() {
      try {
        return localStorage.getItem(ADMIN_PIN_STORAGE_KEY) || 'oscal';
      } catch {
        return 'oscal';
      }
    }

    isOwnerAdmin() {
      return Boolean(this.adminUnlocked);
    }

    isAdmin() {
      return Boolean(this.adminUnlocked);
    }

    getCoupons() {
      try {
        const raw = localStorage.getItem(COUPONS_STORAGE_KEY);
        if (raw) return JSON.parse(raw);
      } catch {
        // Ignore storage error
      }
      const seeded = {
        OSCAL10: { type: 'percent', value: 10, label: 'Giảm 10%', appliesToLabel: 'Tất cả sản phẩm', scopeType: 'all', scopeValue: '', active: true },
        ESPORTS200: { type: 'fixed', value: 200000, label: 'Giảm 200.000₫', appliesToLabel: 'Tất cả sản phẩm', scopeType: 'all', scopeValue: '', active: true },
      };
      this.saveCoupons(seeded);
      return seeded;
    }

    saveCoupons(coupons) {
      try {
        localStorage.setItem(COUPONS_STORAGE_KEY, JSON.stringify(coupons));
      } catch {
        // Ignore storage error
      }
    }

    loadProductOverrides() {
      try {
        const raw = localStorage.getItem(PRODUCTS_OVERRIDE_STORAGE_KEY);
        return raw ? JSON.parse(raw) : {};
      } catch {
        return {};
      }
    }

    saveProductOverrides(overrides) {
      try {
        localStorage.setItem(PRODUCTS_OVERRIDE_STORAGE_KEY, JSON.stringify(overrides));
      } catch {
        // Ignore storage error
      }
    }

    loadProductOrder() {
      try {
        const raw = localStorage.getItem(PRODUCT_ORDER_STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
      } catch {
        return [];
      }
    }

    saveProductOrder(order) {
      try {
        localStorage.setItem(PRODUCT_ORDER_STORAGE_KEY, JSON.stringify(order));
      } catch {
        // Ignore storage error
      }
    }

    getOrderedProducts() {
      const all = Object.values(PRODUCTS);
      const order = this.loadProductOrder();
      if (!order.length) return all;
      const map = new Map(all.map((p) => [p.id, p]));
      const ordered = [];
      order.forEach((id) => {
        if (map.has(id)) {
          ordered.push(map.get(id));
          map.delete(id);
        }
      });
      map.forEach((p) => ordered.push(p));
      return ordered;
    }

    loadSiteOverrides() {
      try {
        const raw = localStorage.getItem(SITE_OVERRIDES_STORAGE_KEY);
        return raw ? JSON.parse(raw) : {};
      } catch {
        return {};
      }
    }

    saveSiteOverrides(data) {
      try {
        localStorage.setItem(SITE_OVERRIDES_STORAGE_KEY, JSON.stringify(data));
      } catch {
        // Ignore storage error
      }
    }

    compressImageFile(file, maxWidth = 900) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('Không đọc được file ảnh.'));
        reader.onload = () => {
          const img = new Image();
          img.onerror = () => resolve(String(reader.result || ''));
          img.onload = () => {
            const scale = img.width > maxWidth ? maxWidth / img.width : 1;
            const canvas = document.createElement('canvas');
            canvas.width = Math.round(img.width * scale);
            canvas.height = Math.round(img.height * scale);
            const ctx = canvas.getContext('2d');
            if (!ctx) {
              resolve(String(reader.result || ''));
              return;
            }
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            resolve(canvas.toDataURL('image/webp', 0.85));
          };
          img.src = String(reader.result || '');
        };
        reader.readAsDataURL(file);
      });
    }

    loadCustomProducts() {
      try {
        const raw = localStorage.getItem(CUSTOM_PRODUCTS_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    }

    saveCustomProducts(list) {
      try {
        localStorage.setItem(CUSTOM_PRODUCTS_STORAGE_KEY, JSON.stringify(Array.isArray(list) ? list : []));
      } catch {}
    }

    loadCustomArticles() {
      try {
        const raw = localStorage.getItem(CUSTOM_ARTICLES_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : {};
        return parsed && typeof parsed === 'object' ? parsed : {};
      } catch {
        return {};
      }
    }

    saveCustomArticles(map) {
      try {
        localStorage.setItem(CUSTOM_ARTICLES_STORAGE_KEY, JSON.stringify(map && typeof map === 'object' ? map : {}));
      } catch {}
    }

    getCategoryLabel(cat) {
      const labels = {
        mouse: 'Chuột Gaming',
        keyboard: 'Bàn phím cơ HE',
        audio: 'Tai nghe & Mic',
        monitor: 'Màn hình OLED',
        accessory: 'Phụ kiện & Ghế',
      };
      return labels[cat] || 'Thiết bị OSCAL';
    }

    getProductArticlesList(productId) {
      const prod = PRODUCTS[productId];
      const articles = this.loadCustomArticles();
      const base = articles[productId];
      const list = [];
      if (base) {
        list.push(base);
        if (Array.isArray(base.extraList)) {
          base.extraList.forEach((ex) => {
            if (ex && (ex.h1 || ex.htmlBody)) list.push(ex);
          });
        }
      } else if (prod) {
        list.push({
          productId,
          h1: `Đánh giá thực tế ${prod.name}: Thiết kế, thông số & hiệu năng`,
          summary: prod.description || 'Bài viết đánh giá chi tiết từ phòng thí nghiệm OSCAL Lab.',
          heroImage: prod.image,
          author: 'OSCAL Lab',
          updatedAt: 'Mặc định hệ thống',
          isDefault: true,
        });
      }
      return list;
    }

    getArticleLiveUrl(productId, articleIdx = 0) {
      const base = `https://dothuhien.id.vn/article.html?id=${encodeURIComponent(productId)}`;
      return articleIdx > 0 ? `${base}&art=${articleIdx}` : base;
    }

    renderDynamicArticlePage() {
      const root = document.getElementById('dynamic-article-root');
      if (!root) return;
      const params = new URLSearchParams(window.location.search);
      const id = params.get('id') || '';
      const artIdx = Math.max(0, Number(params.get('art') || 0));
      const prod = PRODUCTS[id];
      const articlesList = this.getProductArticlesList(id);
      const art = articlesList[artIdx] || articlesList[0] || null;

      if (!prod && !art) {
        root.innerHTML = `
          <div style="padding:48px 0;text-align:center;">
            <h1>Không tìm thấy bài viết</h1>
            <p style="color:var(--text-muted);margin:10px 0 20px;">Bài viết hoặc sản phẩm này chưa được tạo hoặc đã bị xóa.</p>
            <a href="index.html" class="btn btn-primary">Quay lại trang chủ</a>
          </div>
        `;
        return;
      }

      const title = (art && art.h1) || (prod ? `Đánh giá thực tế ${prod.name}: Thiết kế, thông số & hiệu năng` : 'Bài viết OSCAL GEAR');
      const catLabel = (art && art.categoryLabel) || (prod ? this.getCategoryLabel(prod.category) : 'Tin tức');
      const heroImg = (art && art.heroImage) || (prod && prod.image) || 'images/chuot-gaming-khong-day-logitech-g304-x-superlight-1_3a0b1fcf394e4061ad4f076af74ac53a_master-opt.webp';
      const summary = (art && art.summary) || (prod && prod.description) || 'Bài viết đánh giá chi tiết từ phòng thí nghiệm OSCAL Lab.';
      const sections = (art && Array.isArray(art.sections) && art.sections.length > 0)
        ? art.sections
        : [
            {
              h2: '1. Thiết kế & Chất lượng hoàn thiện',
              body: prod?.description || 'Sản phẩm được thiết kế tối giản chuẩn thi đấu, tối ưu độ bền và trải nghiệm sử dụng hàng ngày.',
            },
            {
              h2: '2. Hiệu năng & Thông số nổi bật',
              body: prod?.performance || 'Độ trễ thấp, phản hồi chính xác và ổn định trong thời gian dài.',
            },
          ];
      const updatedAt = (art && art.updatedAt) || new Date().toLocaleDateString('vi-VN');
      const author = (art && art.author) || 'OSCAL Lab';

      document.title = `${title} — OSCAL GEAR`;
      root.innerHTML = `
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="index.html">Trang chủ</a>
          <span aria-hidden="true">/</span>
          <a href="index.html#catalog">${escapeHtml(catLabel)}</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">${escapeHtml(prod ? prod.name : title)}</span>
        </nav>

        <div class="article-layout">
          <article class="article-main">
            <header class="article-header">
              <span class="news-cat">${escapeHtml(catLabel)}</span>
              <h1>${escapeHtml(title)}</h1>
              <div class="article-byline">
                <span>Tác giả: <strong>${escapeHtml(author)}</strong></span>
                <span>Cập nhật: ${escapeHtml(updatedAt)}</span>
                ${prod ? `<span>SKU: ${escapeHtml(prod.sku || id)} • Giá: ${formatVND(prod.price)}</span>` : ''}
              </div>
            </header>

            <figure class="article-hero-img">
              <img src="${escapeHtml(heroImg)}" alt="${escapeHtml(title)}" width="900" height="506">
            </figure>

            <div class="article-prose">
              ${
                prod && Array.isArray(prod.specs) && prod.specs.length
                  ? `<ul class="product-specs" style="margin-bottom:16px;">${prod.specs.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ul>`
                  : ''
              }
              <div class="article-callout">
                <strong>Tóm tắt nhanh:</strong> ${escapeHtml(summary)}
              </div>
              ${
                art && art.htmlBody
                  ? art.htmlBody
                  : sections
                      .map(
                        (sec) => `
                        <h2>${escapeHtml(sec.h2 || '')}</h2>
                        <p>${escapeHtml(sec.body || '').replace(/\n/g, '<br>')}</p>
                      `
                      )
                      .join('')
              }
              <p style="font-size:0.84rem;color:var(--text-muted);margin-top:16px;"><em>Nguồn ảnh &amp; bài viết: OSCAL GEAR Editorial.</em></p>
            </div>
          </article>

          <aside class="article-sidebar" aria-label="Sản phẩm trong bài viết">
            <div class="sidebar-box">
              <h3>Sản phẩm trong bài viết</h3>
              ${
                prod
                  ? `
                  <div class="mini-product" data-selected-color="${escapeHtml(prod.defaultColor || 'Đen')}">
                    <img src="${escapeHtml(prod.image)}" alt="${escapeHtml(prod.name)}">
                    <div>
                      <a href="${escapeHtml(prod.url || `article.html?id=${encodeURIComponent(prod.id)}`)}" style="font-weight:700;font-size:0.95rem;">${escapeHtml(prod.name)}</a>
                      <div style="color:var(--text-main);font-weight:800;margin:4px 0;">${formatVND(prod.price)}</div>
                      <button type="button" class="add-cart-btn" data-add-cart="${escapeHtml(prod.id)}" style="padding:5px 10px;font-size:0.8rem;">Thêm vào giỏ</button>
                    </div>
                  </div>
                `
                  : '<p style="font-size:0.86rem;color:var(--text-muted);">Chưa gắn sản phẩm cụ thể.</p>'
              }
            </div>
          </aside>
        </div>
      `;
    }

    applyProductOverrides() {
      const overrides = this.loadProductOverrides();
      const siteOv = this.loadSiteOverrides();
      const heroImgEl = document.querySelector('.hero-banner-wrap img');
      if (heroImgEl && siteOv.heroImage) {
        heroImgEl.src = siteOv.heroImage;
      }

      const customProducts = this.loadCustomProducts();
      const customArticles = this.loadCustomArticles();
      const grid = document.getElementById('product-grid');
      const heroDrops = document.querySelector('.hero-drops');

      customProducts.forEach((cp) => {
        if (!cp || !cp.id) return;
        const articleHref = `article.html?id=${encodeURIComponent(cp.id)}`;
        PRODUCTS[cp.id] = {
          id: cp.id,
          sku: cp.sku || cp.id.toUpperCase(),
          name: cp.name,
          category: cp.category || 'mouse',
          price: Number(cp.price) || 0,
          oldPrice: Number(cp.oldPrice) || 0,
          image: cp.image || 'images/chuot-gaming-khong-day-logitech-g304-x-superlight-1_3a0b1fcf394e4061ad4f076af74ac53a_master-opt.webp',
          url: articleHref,
          articleUrl: articleHref,
          keywords: `${cp.name} ${cp.defaultColor || ''} ${(cp.specs || []).join(' ')} ${cp.description || ''} ${cp.performance || ''}`.toLowerCase(),
          defaultColor: cp.defaultColor || 'Đen',
          specs: Array.isArray(cp.specs) ? cp.specs : [],
          description: cp.description || '',
          performance: cp.performance || '',
          stock: typeof cp.stock === 'number' ? cp.stock : 15,
          isCustom: true,
        };

        if (grid && !grid.querySelector(`.product-card[data-id="${cp.id}"]`)) {
          const card = document.createElement('article');
          card.className = 'product-card';
          card.dataset.id = cp.id;
          card.dataset.category = cp.category || 'mouse';
          card.dataset.price = String(PRODUCTS[cp.id].price);
          card.dataset.colors = cp.defaultColor || 'Đen';
          card.dataset.selectedColor = cp.defaultColor || 'Đen';
          card.dataset.name = `${cp.name} ${PRODUCTS[cp.id].keywords}`;
          card.dataset.keywords = PRODUCTS[cp.id].keywords;
          const specTags = (PRODUCTS[cp.id].specs || []).slice(0, 3).map((s) => `<li>${escapeHtml(s)}</li>`).join('');
          const oldPriceHtml = PRODUCTS[cp.id].oldPrice > PRODUCTS[cp.id].price
            ? `<span class="price-old">${formatVND(PRODUCTS[cp.id].oldPrice)}</span>`
            : '';
          card.innerHTML = `
            <div class="product-thumb">
              <span class="product-badge">NEW DROP</span>
              <span class="product-sku-tag">${escapeHtml(PRODUCTS[cp.id].sku)}</span>
              <a href="${articleHref}"><img decoding="async" src="${escapeHtml(PRODUCTS[cp.id].image)}" alt="${escapeHtml(cp.name)}" width="800" height="600" loading="lazy"></a>
            </div>
            <div class="product-body">
              <div class="product-meta-row"><span class="product-category">${escapeHtml(this.getCategoryLabel(cp.category))}</span><span class="stock-status">Còn hàng</span></div>
              <h3 class="product-title"><a href="${articleHref}">${escapeHtml(cp.name)}</a></h3>
              <div class="color-picker">
                <button type="button" class="swatch-btn active" style="background:#111215" data-color-name="${escapeHtml(cp.defaultColor || 'Đen')}" aria-pressed="true"></button>
                <span class="selected-color-label">${escapeHtml(cp.defaultColor || 'Đen')}</span>
              </div>
              <ul class="product-specs">${specTags}</ul>
              ${cp.description ? `<p style="font-size:0.78rem;color:var(--text-muted);margin:0 0 6px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">${escapeHtml(cp.description)}</p>` : ''}
              ${cp.performance ? `<p style="font-size:0.76rem;color:var(--pink);margin:0 0 8px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">⚡ ${escapeHtml(cp.performance)}</p>` : ''}
              <div class="product-footer">
                <div class="price-wrap">
                  <span class="price-current">${formatVND(PRODUCTS[cp.id].price)}</span>
                  ${oldPriceHtml}
                </div>
                <button type="button" class="add-cart-btn" data-add-cart="${escapeHtml(cp.id)}">Thêm vào giỏ</button>
              </div>
            </div>
          `;
          grid.appendChild(card);
        }

        if (heroDrops && !heroDrops.querySelector(`.drop-item[data-custom-drop="${cp.id}"]`)) {
          const dropA = document.createElement('a');
          dropA.className = 'drop-item';
          dropA.href = articleHref;
          dropA.dataset.customDrop = cp.id;
          dropA.innerHTML = `
            <img src="${escapeHtml(PRODUCTS[cp.id].image)}" alt="${escapeHtml(cp.name)}" width="80" height="60" loading="lazy">
            <div>
              <div class="drop-item-title">${escapeHtml(cp.name)}</div>
              <div class="drop-item-price">${formatVND(PRODUCTS[cp.id].price)}</div>
            </div>
          `;
          const titleEl = heroDrops.querySelector('.hero-drops-title');
          if (titleEl && titleEl.nextSibling) {
            heroDrops.insertBefore(dropA, titleEl.nextSibling);
          } else {
            heroDrops.appendChild(dropA);
          }
        }
      });

      Object.entries(PRODUCTS).forEach(([id, prod]) => {
        if (!prod._defaultImage) prod._defaultImage = prod.image;
        if (typeof prod.stock !== 'number') prod.stock = 15;
        const ov = overrides[id];
        if (ov) {
          if (typeof ov.price === 'number' && ov.price > 0) prod.price = ov.price;
          if (typeof ov.stock === 'number' && ov.stock >= 0) prod.stock = ov.stock;
          if (ov.image) prod.image = ov.image;
          else prod.image = prod._defaultImage;
          prod.hidden = Boolean(ov.hidden);
        } else {
          prod.image = prod._defaultImage;
          prod.hidden = false;
        }
        if (customArticles[id]) {
          prod.articleUrl = `article.html?id=${encodeURIComponent(id)}`;
        }

        const card = document.querySelector(`.product-card[data-id="${id}"]`);
        if (card) {
          card.dataset.price = String(prod.price);
          card.hidden = Boolean(prod.hidden);
          const thumbImg = card.querySelector('.product-thumb img');
          if (thumbImg) {
            const prefix = this.assetPrefix || '';
            thumbImg.src = `${prefix}${prod.image}`.replace(/^(\.\.\/)+data:/, 'data:').replace(/^(\.\.\/)+(https?:)/, '$2');
          }
          const priceEl = card.querySelector('.price-current');
          if (priceEl) priceEl.textContent = formatVND(prod.price);
          const oldPriceEl = card.querySelector('.price-old');
          if (oldPriceEl) {
            const oldNum = prod.oldPrice && prod.oldPrice > prod.price ? prod.oldPrice : Math.round((prod.price * 1.15) / 10000) * 10000;
            oldPriceEl.textContent = formatVND(oldNum);
          }
          const stockEl = card.querySelector('.stock-status');
          const addBtn = card.querySelector('.add-cart-btn');
          if (prod.stock <= 0) {
            if (stockEl) {
              stockEl.textContent = 'Hết hàng';
              stockEl.classList.add('out-of-stock');
            }
            if (addBtn) {
              addBtn.disabled = true;
              addBtn.textContent = 'Hết hàng';
            }
          } else {
            if (stockEl) {
              stockEl.textContent = prod.stock <= 3 ? `Sắp hết (${prod.stock})` : 'Còn hàng';
              stockEl.classList.remove('out-of-stock');
            }
            if (addBtn) {
              addBtn.disabled = false;
              addBtn.textContent = 'Thêm vào giỏ';
            }
          }
        }

        const dropLink = document.querySelector(`.drop-item[href*="${prod.url}"]`);
        if (dropLink) {
          const dImg = dropLink.querySelector('img');
          if (dImg) dImg.src = prod.image;
          const dPrice = dropLink.querySelector('.drop-item-price');
          if (dPrice) dPrice.textContent = formatVND(prod.price);
        }
      });

      const order = this.loadProductOrder();
      if (grid && order.length) {
        order.forEach((id) => {
          const card = grid.querySelector(`.product-card[data-id="${id}"]`);
          if (card) grid.appendChild(card);
        });
      }
    }

    loadAuditLogs() {
      try {
        const raw = localStorage.getItem(AUDIT_STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
      } catch {
        return [];
      }
    }

    logAudit(action, detail) {
      try {
        const logs = this.loadAuditLogs();
        logs.unshift({
          actor: this.currentUser?.username || 'system',
          action,
          detail,
          at: new Date().toLocaleString('vi-VN'),
        });
        localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(logs.slice(0, 50)));
      } catch {
        // Ignore storage error
      }
    }

    printShippingSlip(order) {
      const win = window.open('', '_blank', 'width=680,height=720');
      if (!win) {
        this.showToast('Trình duyệt đang chặn popup. Vui lòng cho phép popup để in phiếu.');
        return;
      }
      const itemsHtml = (order.items || [])
        .map((i) => `<tr><td style="padding:6px;border-bottom:1px solid #ddd;">${escapeHtml(i.name)}</td><td style="padding:6px;border-bottom:1px solid #ddd;text-align:center;">${i.qty}</td></tr>`)
        .join('');
      win.document.write(`
        <!DOCTYPE html><html lang="vi"><head><meta charset="UTF-8"><title>Phiếu giao hàng #${escapeHtml(order.orderCode)}</title></head>
        <body style="font-family:Arial,sans-serif;padding:24px;color:#111;">
          <h2 style="margin:0 0 6px;">OSCAL GEAR — PHIẾU GIAO HÀNG HỎA TỐC</h2>
          <p style="margin:0 0 16px;color:#555;">Mã đơn: <strong>#${escapeHtml(order.orderCode)}</strong> • Ngày đặt: ${escapeHtml(order.createdAt)}</p>
          <hr>
          <p><strong>Người nhận:</strong> ${escapeHtml(order.name)} — ${escapeHtml(order.phone)}</p>
          <p><strong>Địa chỉ:</strong> ${escapeHtml(order.address)}</p>
          <p><strong>Thanh toán:</strong> ${escapeHtml(String(order.payment || '').toUpperCase())} ${order.paid ? '(Đã thanh toán)' : ''}</p>
          <table style="width:100%;border-collapse:collapse;margin:14px 0;">
            <thead><tr><th style="text-align:left;padding:6px;border-bottom:2px solid #111;">Sản phẩm</th><th style="text-align:center;padding:6px;border-bottom:2px solid #111;">SL</th></tr></thead>
            <tbody>${itemsHtml}</tbody>
          </table>
          <h3 style="text-align:right;">Tổng thu: ${formatVND(order.total || 0)}</h3>
          ${order.adminNote ? `<p><strong>Ghi chú:</strong> ${escapeHtml(order.adminNote)}</p>` : ''}
          <script>window.print();</script>
        </body></html>
      `);
      win.document.close();
    }

    mountAuthUi() {
      const headerActions = document.querySelector('.header-actions');
      if (!headerActions) return;
      const brandDomain = document.querySelector('.brand-domain');
      if (brandDomain && /^https?:$/.test(window.location.protocol) && window.location.hostname !== 'localhost' && !/^127\./.test(window.location.hostname)) {
        brandDomain.textContent = window.location.hostname.replace(/^www\./i, '');
      }
      let wrap = document.getElementById('auth-header-wrap');
      if (!wrap) {
        headerActions.insertAdjacentHTML(
          'beforeend',
          '<div id="auth-header-wrap" class="auth-header-wrap"></div>'
        );
        wrap = document.getElementById('auth-header-wrap');
      }

      if (!this._adminShortcutBound) {
        this._adminShortcutBound = true;
        let seq = '';
        let lastKeyTs = 0;
        document.addEventListener('keydown', (e) => {
          if (this.currentUser) return;
          if (e.ctrlKey || e.metaKey || e.altKey) return;
          const tag = (e.target?.tagName || '').toLowerCase();
          if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target?.isContentEditable) return;
          const k = String(e.key || '').toLowerCase();
          if (!/^[a-z]$/.test(k)) {
            seq = '';
            return;
          }
          const now = Date.now();
          if (now - lastKeyTs > 2000) seq = '';
          lastKeyTs = now;
          seq = (seq + k).slice(-5);
          if (seq === 'oscal') {
            seq = '';
            if (!this.isLocalOrigin()) return;
            this.navigateSmooth(`${this.assetPrefix}admin.html`, 'Đang mở Trang Quản trị...');
          }
        });
      }
    }

    updateAuthHeader() {
      const wrap = this.authHeaderWrap || document.getElementById('auth-header-wrap');
      if (!wrap) return;

      const userIconSvg =
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>';

      if (!this.currentUser) {
        wrap.innerHTML = `
          <button id="open-auth-btn" class="header-btn auth-header-btn" type="button" aria-label="Đăng nhập tài khoản">
            ${userIconSvg}
            <span>Đăng nhập</span>
          </button>
        `;
      } else {
        wrap.innerHTML = `
          <button id="open-auth-btn" class="header-btn auth-header-btn" type="button" aria-label="Tài khoản ${escapeHtml(this.currentUser.username)}">
            ${userIconSvg}
            <span>${escapeHtml(this.currentUser.username)}</span>
          </button>
        `;
      }

      document.getElementById('open-auth-btn')?.addEventListener('click', () => {
        this.toggleAuthModal(true);
      });
    }

    mountAuthModal() {
      if (document.getElementById('auth-modal')) return;
      document.body.insertAdjacentHTML(
        'beforeend',
        `
        <div id="auth-modal" class="checkout-modal" role="dialog" aria-modal="true" aria-labelledby="auth-modal-title" aria-hidden="true">
          <div class="checkout-dialog">
            <div class="checkout-header">
              <h2 id="auth-modal-title">Tài khoản OSCAL GEAR</h2>
              <button id="close-auth-btn" type="button" aria-label="Đóng cửa sổ tài khoản" style="font-size:1.5rem;line-height:1;">&times;</button>
            </div>
            <div id="auth-body"></div>
          </div>
        </div>
        `
      );
    }

    isLocalOrigin() {
      return /^(localhost|127\.0\.0\.1)$/i.test(window.location.hostname) || window.location.protocol === 'file:';
    }

    mountAdminModal() {
      if (!this.isLocalOrigin()) return;
      if (document.getElementById('admin-modal')) return;
      document.body.insertAdjacentHTML(
        'beforeend',
        `
        <div id="admin-modal" class="checkout-modal" role="dialog" aria-modal="true" aria-labelledby="admin-modal-title" aria-hidden="true">
          <div class="checkout-dialog admin-dialog">
            <div class="checkout-header">
              <h2 id="admin-modal-title">Trang Quản Trị — OSCAL GEAR (oscalhaune)</h2>
              <button id="close-admin-btn" type="button" aria-label="Đóng trang quản trị" style="font-size:1.5rem;line-height:1;">&times;</button>
            </div>
            <div id="admin-body"></div>
          </div>
        </div>
        `
      );
    }

    toggleAuthModal(open) {
      if (open) {
        this.authMode = 'login';
        this.pendingReset = null;
        this.renderAuthModal();
      }
      this.authModal?.classList.toggle('open', open);
      this.drawerBackdrop?.classList.toggle('open', open);
      this.authModal?.setAttribute('aria-hidden', String(!open));
      this.drawerBackdrop?.setAttribute('aria-hidden', String(!open));
    }

    toggleAdminModal(open) {
      if (!this.isLocalOrigin()) return;
      if (open) {
        if (this.currentUser || !this.isAdmin()) {
          this.showToast('Vui lòng vào trang Quản trị riêng khi chưa đăng nhập tài khoản.');
          return;
        }
        this.renderAdminModal();
      }
      this.adminModal?.classList.toggle('open', open);
      this.drawerBackdrop?.classList.toggle('open', open);
      this.adminModal?.setAttribute('aria-hidden', String(!open));
      this.drawerBackdrop?.setAttribute('aria-hidden', String(!open));
    }

    mergeCartItems(existingCart, incomingCart) {
      const merged = (existingCart || []).map((item) => ({ ...item }));
      (incomingCart || []).forEach((item) => {
        const found = merged.find((m) => m.key === item.key);
        if (found) {
          found.qty += item.qty;
        } else {
          merged.push({ ...item });
        }
      });
      return merged;
    }

    renderAuthModal() {
      if (!this.authBody) return;

      if (this.currentUser) {
        const totalItems = this.cart.reduce((s, i) => s + i.qty, 0);
        const role = this.currentUser.role || 'user';
        const roleLabel =
          role === 'staff'
            ? 'Nhân viên duyệt đơn'
            : role === 'support'
            ? 'Nhân viên CSKH'
            : 'Tài khoản thành viên';
        const roleBtnHtml =
          role === 'staff'
            ? '<button type="button" id="auth-open-staff-btn" class="btn btn-primary">Duyệt đơn &amp; Mã giảm giá</button>'
            : role === 'support'
            ? '<button type="button" id="auth-open-support-btn" class="btn btn-primary">Chăm sóc khách hàng</button>'
            : '';
        const isEmployee = role === 'staff' || role === 'support';
        const activeShift = isEmployee ? this.getActiveShift(this.currentUser.username) : null;
        const assignedShift = isEmployee ? this.getEmployeeAssignedShift(this.currentUser.username) : null;
        const checkinBtnHtml = isEmployee
          ? activeShift
            ? `<button type="button" id="auth-checkout-btn" class="btn btn-primary" style="background:var(--status-danger);border-color:var(--status-danger);color:#fff;">Check-out (Kết thúc ca)</button>`
            : `<button type="button" id="auth-checkin-btn" class="btn btn-primary" style="background:var(--status-green);border-color:var(--status-green);color:#04120c;">Check-in (Bắt đầu ca)</button>`
          : '';
        const teamChatBtnHtml = isEmployee
          ? '<button type="button" id="auth-open-team-chat-btn" class="btn btn-secondary" style="border-color:var(--pink);color:var(--pink);">OSCALGEAR - nhóm nhân viên kĩ thuật</button>'
          : '';

        this.authBody.innerHTML = `
          <div class="auth-account-box">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
              <div>
                <div style="font-size:1.05rem;font-weight:800;color:var(--text-main);">
                  👤 ${escapeHtml(this.currentUser.username)}
                </div>
                <div style="font-size:0.82rem;color:var(--text-muted);">
                  ${roleLabel} • Đăng ký: ${escapeHtml(this.currentUser.createdAt || 'Hôm nay')}
                </div>
              </div>
              <span class="admin-badge ${!isEmployee || activeShift ? 'success' : ''}">
                ${isEmployee ? (activeShift ? 'Đang trong ca (Hoạt động)' : 'Chưa Check-in (Ngoại tuyến)') : 'Đang hoạt động'}
              </span>
            </div>
            ${
              assignedShift
                ? `<div style="font-size:0.82rem;color:var(--pink);font-weight:700;">📅 Ca được phân: ${escapeHtml(assignedShift.shiftLabel)} (${escapeHtml(assignedShift.schedule)}) • ${escapeHtml(assignedShift.task)}</div>`
                : ''
            }
            ${
              activeShift
                ? `<div style="font-size:0.82rem;color:var(--status-green);font-weight:700;">⏱ Đang chấm công từ: ${escapeHtml(activeShift.checkInText)}</div>`
                : ''
            }
            <div style="font-size:0.88rem;color:var(--text-body);">
              Giỏ hàng của bạn đang lưu <strong>${totalItems}</strong> sản phẩm và sẽ được giữ nguyên mỗi khi đăng nhập lại.
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              ${roleBtnHtml}
              ${checkinBtnHtml}
              ${teamChatBtnHtml}
              <button type="button" id="auth-logout-btn" class="btn btn-secondary">Đăng xuất</button>
            </div>
          </div>
        `;
        document.getElementById('auth-checkin-btn')?.addEventListener('click', () => {
          this.handleStaffCheckIn();
        });
        document.getElementById('auth-checkout-btn')?.addEventListener('click', () => {
          this.handleStaffCheckOut();
        });
        document.getElementById('auth-open-staff-btn')?.addEventListener('click', () => {
          this.toggleAuthModal(false);
          this.openRoleWorkspace('staff');
        });
        document.getElementById('auth-open-support-btn')?.addEventListener('click', () => {
          this.toggleAuthModal(false);
          this.openRoleWorkspace('support');
        });
        document.getElementById('auth-open-team-chat-btn')?.addEventListener('click', () => {
          this.toggleAuthModal(false);
          this.openTeamChatModal();
        });
        document.getElementById('auth-logout-btn')?.addEventListener('click', () => {
          this.handleLogout();
        });
        return;
      }

      const mode = this.authMode || 'login';
      const isLogin = mode === 'login';
      const isRegister = mode === 'register';
      const isForgot = mode === 'forgot';
      const hasPendingReset = Boolean(this.pendingReset);

      this.authBody.innerHTML = `
        <div id="auth-error" class="auth-error" hidden></div>
        <div id="auth-success" style="display:none;padding:9px 12px;border-radius:6px;background:rgba(5,150,105,0.12);border:1px solid rgba(5,150,105,0.35);color:var(--status-green);font-size:0.84rem;font-weight:600;margin-bottom:10px;"></div>
        ${
          isLogin
            ? `
            <form id="auth-login-form" class="auth-form">
              <div class="auth-field">
                <input id="login-username" name="username" type="text" placeholder="Số điện thoại, email hoặc tên đăng nhập" required autocomplete="username">
              </div>
              <div class="auth-field">
                <div class="password-wrap">
                  <input id="login-password" name="password" type="password" placeholder="Mật khẩu" required autocomplete="current-password">
                  <button type="button" class="pw-toggle-btn" data-toggle-pw aria-label="Hiện hoặc ẩn mật khẩu" aria-pressed="false" title="Hiện / Ẩn mật khẩu">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  </button>
                </div>
              </div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:0.84rem;">
                <label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;color:var(--text-body);">
                  <input type="checkbox" name="remember" checked style="width:15px;height:15px;accent-color:var(--pink);">
                  <span>Ghi nhớ đăng nhập</span>
                </label>
                <button type="button" data-auth-tab="forgot" style="color:var(--pink);font-weight:700;">Quên mật khẩu?</button>
              </div>
              <button type="submit" class="btn btn-primary" style="width:100%;padding:11px 16px;font-size:0.95rem;">Đăng nhập</button>
              <div style="text-align:center;font-size:0.85rem;color:var(--text-muted);margin-top:4px;">
                Chưa có tài khoản? <button type="button" data-auth-tab="register" style="color:var(--pink);font-weight:700;">Đăng ký ngay</button>
              </div>
            </form>
            `
            : isRegister
            ? `
            <form id="auth-register-form" class="auth-form">
              <div class="auth-field">
                <label for="reg-username">Tên đăng nhập</label>
                <input id="reg-username" name="username" type="text" placeholder="Ví dụ: gamer_pro99 (từ 3 ký tự)" required minlength="3" autocomplete="username">
              </div>
              <div class="auth-field">
                <label for="reg-contact">Email (Gmail) hoặc Số điện thoại *</label>
                <input id="reg-contact" name="contact" type="text" placeholder="Nhập Gmail hoặc SĐT..." required>
              </div>
              <div class="auth-field">
                <label for="reg-password">Mật khẩu</label>
                <div class="password-wrap">
                  <input id="reg-password" name="password" type="password" placeholder="Ít nhất 6 ký tự..." required minlength="6" autocomplete="new-password">
                  <button type="button" class="pw-toggle-btn" data-toggle-pw aria-label="Hiện hoặc ẩn mật khẩu" aria-pressed="false" title="Hiện / Ẩn mật khẩu">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  </button>
                </div>
              </div>
              <div class="auth-field">
                <label for="reg-confirm">Nhập lại mật khẩu</label>
                <div class="password-wrap">
                  <input id="reg-confirm" name="confirmPassword" type="password" placeholder="Nhập lại mật khẩu..." required minlength="6" autocomplete="new-password">
                  <button type="button" class="pw-toggle-btn" data-toggle-pw aria-label="Hiện hoặc ẩn mật khẩu" aria-pressed="false" title="Hiện / Ẩn mật khẩu">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  </button>
                </div>
              </div>
              <button type="submit" class="btn btn-primary" style="width:100%;padding:11px 16px;font-size:0.95rem;">Đăng ký</button>
              <div style="text-align:center;font-size:0.85rem;color:var(--text-muted);margin-top:4px;">
                Đã có tài khoản? <button type="button" data-auth-tab="login" style="color:var(--pink);font-weight:700;">Đăng nhập ngay</button>
              </div>
            </form>
            `
            : !hasPendingReset
            ? `
            <form id="auth-forgot-request-form" class="auth-form">
              <div class="auth-field">
                <label for="forgot-username">Tên đăng nhập</label>
                <input id="forgot-username" name="username" type="text" placeholder="Nhập tên tài khoản cần khôi phục..." required>
              </div>
              <div class="auth-field">
                <label for="forgot-contact">Gmail đã đăng ký</label>
                <input id="forgot-contact" name="contact" type="email" placeholder="Nhập Gmail đã liên kết..." required>
              </div>
              <button type="submit" class="btn btn-primary" style="width:100%;">Gửi mã xác nhận</button>
              <div style="text-align:center;font-size:0.85rem;color:var(--text-muted);margin-top:4px;">
                <button type="button" data-auth-tab="login" style="color:var(--pink);font-weight:700;">&larr; Quay lại đăng nhập</button>
              </div>
            </form>
            `
            : `
            <div style="padding:10px 12px;border-radius:6px;background:rgba(5,150,105,0.12);border:1px solid rgba(5,150,105,0.35);color:var(--status-green);font-size:0.84rem;font-weight:600;margin-bottom:12px;">
              Đã gửi mã xác nhận 6 số tới Gmail <strong>${escapeHtml(this.pendingReset.contact)}</strong>.<br>
              Vui lòng kiểm tra hộp thư đến (hoặc mục Thư rác / Spam) để lấy mã.
            </div>
            <form id="auth-forgot-reset-form" class="auth-form">
              <div class="auth-field">
                <label for="reset-code">Mã xác nhận (6 số)</label>
                <input id="reset-code" name="code" type="text" inputmode="numeric" maxlength="6" placeholder="Nhập 6 chữ số..." required>
              </div>
              <div class="auth-field">
                <label for="reset-password">Mật khẩu mới</label>
                <div class="password-wrap">
                  <input id="reset-password" name="newPassword" type="password" placeholder="Ít nhất 6 ký tự..." required minlength="6">
                  <button type="button" class="pw-toggle-btn" data-toggle-pw aria-label="Hiện hoặc ẩn mật khẩu" aria-pressed="false" title="Hiện / Ẩn mật khẩu">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  </button>
                </div>
              </div>
              <div class="auth-field">
                <label for="reset-confirm">Nhập lại mật khẩu mới</label>
                <div class="password-wrap">
                  <input id="reset-confirm" name="confirmPassword" type="password" placeholder="Nhập lại mật khẩu mới..." required minlength="6">
                  <button type="button" class="pw-toggle-btn" data-toggle-pw aria-label="Hiện hoặc ẩn mật khẩu" aria-pressed="false" title="Hiện / Ẩn mật khẩu">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  </button>
                </div>
              </div>
              <div style="display:flex;gap:8px;">
                <button type="button" id="cancel-reset-btn" class="btn btn-secondary">Quay lại</button>
                <button type="submit" class="btn btn-primary" style="flex:1;">Đặt lại mật khẩu</button>
              </div>
            </form>
            `
        }
      `;

      this.authBody.querySelectorAll('[data-auth-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.authMode = btn.dataset.authTab;
          if (this.authMode !== 'forgot') this.pendingReset = null;
          this.renderAuthModal();
        });
      });

      document.getElementById('auth-login-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        this.handleLogin(new FormData(e.target));
      });

      document.getElementById('auth-register-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        this.handleRegister(new FormData(e.target));
      });

      document.getElementById('auth-forgot-request-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        this.handleForgotRequest(new FormData(e.target));
      });

      document.getElementById('auth-forgot-reset-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        this.handleForgotReset(new FormData(e.target));
      });

      document.getElementById('cancel-reset-btn')?.addEventListener('click', () => {
        this.pendingReset = null;
        this.renderAuthModal();
      });
    }

    showAuthError(msg) {
      const el = document.getElementById('auth-error');
      if (!el) return;
      el.textContent = msg;
      el.hidden = false;
      clearTimeout(this._authErrTimer);
      this._authErrTimer = setTimeout(() => {
        const currentEl = document.getElementById('auth-error');
        if (currentEl) {
          currentEl.hidden = true;
          currentEl.textContent = '';
        }
      }, 2500);
    }

    loadPresenceMap() {
      try {
        const raw = localStorage.getItem(PRESENCE_STORAGE_KEY);
        return raw ? JSON.parse(raw) : {};
      } catch {
        return {};
      }
    }

    touchUserPresence(username = null) {
      const target = username || this.currentUser?.username;
      if (!target) return;
      try {
        const map = this.loadPresenceMap();
        map[target] = Date.now();
        localStorage.setItem(PRESENCE_STORAGE_KEY, JSON.stringify(map));
      } catch {}
    }

    clearUserPresence(username) {
      if (!username) return;
      try {
        const map = this.loadPresenceMap();
        delete map[username];
        localStorage.setItem(PRESENCE_STORAGE_KEY, JSON.stringify(map));
      } catch {}
    }

    loadAttendance() {
      try {
        const raw = localStorage.getItem(ATTENDANCE_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    }

    saveAttendance(list) {
      try {
        localStorage.setItem(ATTENDANCE_STORAGE_KEY, JSON.stringify((list || []).slice(0, 300)));
        if (!this._isCloudPulling) this.scheduleStoreDataSync('merge');
      } catch {}
    }

    loadBonusHours() {
      try {
        const raw = localStorage.getItem('oscal_gear_payroll_bonus_hours_v1');
        const parsed = raw ? JSON.parse(raw) : {};
        return parsed && typeof parsed === 'object' ? parsed : {};
      } catch {
        return {};
      }
    }

    saveBonusHours(map) {
      try {
        localStorage.setItem('oscal_gear_payroll_bonus_hours_v1', JSON.stringify(map || {}));
        if (!this._isCloudPulling) this.scheduleStoreDataSync('merge');
      } catch {}
    }

    getActiveShift(username) {
      if (!username) return null;
      return this.loadAttendance().find((s) => s.username === username && !s.checkOutMs) || null;
    }

    loadShiftAssignments() {
      try {
        const raw = localStorage.getItem(SHIFTS_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    }

    saveShiftAssignments(list) {
      try {
        localStorage.setItem(SHIFTS_STORAGE_KEY, JSON.stringify((list || []).slice(0, 200)));
        if (!this._isCloudPulling) this.scheduleStoreDataSync('merge');
      } catch {}
    }

    getEmployeeAssignedShift(username, dateStr) {
      if (!username) return null;
      const today = dateStr || new Date().toISOString().slice(0, 10);
      return (
        this.loadShiftAssignments().find(
          (s) => s.username === username && (!s.workDate || s.workDate === today)
        ) || null
      );
    }

    parseHmToMinutes(hm, fallbackMins) {
      const m = String(hm || '').match(/^(\d{1,2}):(\d{2})$/);
      if (!m) return fallbackMins;
      return Number(m[1]) * 60 + Number(m[2]);
    }

    isTimeInShiftWindow(nowMins, startMins, endMins, graceMins = 60) {
      if (endMins > startMins) {
        return nowMins >= startMins - graceMins && nowMins <= endMins + graceMins;
      }
      // Ca qua đêm (vd 22:00 - 06:00)
      return nowMins >= startMins - graceMins || nowMins <= endMins + graceMins;
    }

    handleStaffCheckIn() {
      if (!this.currentUser) return;
      const uname = this.currentUser.username;
      if (this.getActiveShift(uname)) return;
      const now = new Date();
      const mins = now.getHours() * 60 + now.getMinutes();
      const todayIso = now.toISOString().slice(0, 10);
      const assigned = this.getEmployeeAssignedShift(uname, todayIso);
      const expectedStart = assigned ? this.parseHmToMinutes(assigned.startTime, 8 * 60 + 30) : 0;
      const expectedEnd = assigned ? this.parseHmToMinutes(assigned.endTime, 17 * 60 + 30) : 0;
      const isOffShift = !assigned || !this.isTimeInShiftWindow(mins, expectedStart, expectedEnd, 60);

      let rawLateIn = 0;
      if (!isOffShift) {
        if (expectedEnd > expectedStart) {
          rawLateIn = Math.max(0, mins - expectedStart);
        } else {
          rawLateIn = mins >= expectedStart ? mins - expectedStart : 24 * 60 - expectedStart + mins;
        }
      }
      const lateInMinutes = !isOffShift && rawLateIn >= 30 ? rawLateIn : 0;
      const list = this.loadAttendance();
      list.unshift({
        id: `ca-${Date.now()}`,
        username: uname,
        role: this.currentUser.role,
        shiftName: isOffShift ? 'Ngoài ca làm được phân' : assigned.shiftLabel,
        expectedStart: assigned?.startTime || '--:--',
        expectedEnd: assigned?.endTime || '--:--',
        isOffShift,
        checkInMs: now.getTime(),
        checkInText: now.toLocaleString('vi-VN'),
        checkOutMs: null,
        checkOutText: '',
        durationHours: 0,
        lateIn: lateInMinutes >= 30,
        lateInMinutes,
        lateOut: false,
        lateOutMinutes: 0,
      });
      this.saveAttendance(list);
      this.touchUserPresence(uname);
      if (isOffShift) {
        this.logAudit('Nhân viên Check-in ngoài ca', `${uname} lúc ${now.toLocaleTimeString('vi-VN')} (Không tính/trừ lương)`);
        this.showToast('Check-in ngoài ca làm — đã ghi nhận thông báo (không tính/trừ lương).');
      } else {
        this.logAudit(
          'Nhân viên Check-in',
          `${uname} lúc ${now.toLocaleTimeString('vi-VN')}${lateInMinutes >= 30 ? ` (Trễ ${lateInMinutes} phút)` : ''}`
        );
        this.showToast(
          lateInMinutes >= 30
            ? `Đã Check-in (trễ ${lateInMinutes} phút >= 30p, trừ ${formatVND(lateInMinutes * 2000)}).`
            : 'Đã Check-in đúng ca! Trạng thái chuyển sang Đang hoạt động.'
        );
      }
      this.renderAuthModal();
    }

    handleStaffCheckOut() {
      if (!this.currentUser) return;
      const uname = this.currentUser.username;
      const list = this.loadAttendance();
      const shift = list.find((s) => s.username === uname && !s.checkOutMs);
      if (!shift) return;
      const now = new Date();
      const diffHours = shift.isOffShift
        ? 0
        : Math.max(0.01, Number(((now.getTime() - shift.checkInMs) / 3600000).toFixed(2)));
      const mins = now.getHours() * 60 + now.getMinutes();
      const expectedStart = this.parseHmToMinutes(shift.expectedStart, 8 * 60 + 30);
      const expectedEnd = this.parseHmToMinutes(shift.expectedEnd, 17 * 60 + 30);
      let rawLateOut = 0;
      if (!shift.isOffShift) {
        if (expectedEnd > expectedStart) {
          rawLateOut = Math.max(0, mins - expectedEnd);
        } else {
          rawLateOut = mins <= 12 * 60 ? Math.max(0, mins - expectedEnd) : 0;
        }
      }
      const lateOutMinutes = !shift.isOffShift && rawLateOut >= 30 ? rawLateOut : 0;
      shift.checkOutMs = now.getTime();
      shift.checkOutText = now.toLocaleString('vi-VN');
      shift.durationHours = diffHours;
      shift.lateOut = lateOutMinutes >= 30;
      shift.lateOutMinutes = lateOutMinutes;
      this.saveAttendance(list);
      this.clearUserPresence(uname);
      if (shift.isOffShift) {
        this.logAudit('Nhân viên Check-out ngoài ca', `${uname} lúc ${now.toLocaleTimeString('vi-VN')} (Không tính/trừ lương)`);
        this.showToast('Đã Check-out ngoài ca — đã ghi nhận thông báo (không tính/trừ lương).');
      } else {
        this.logAudit(
          'Nhân viên Check-out',
          `${uname} • Làm ${diffHours}h${lateOutMinutes >= 30 ? ` (Checkout trễ ${lateOutMinutes} phút)` : ''}`
        );
        this.showToast(`Đã Check-out (${diffHours} giờ)! Có thể Check-in tiếp nếu vào ca kế.`);
      }
      this.renderAuthModal();
    }

    isUserOnline(username) {
      if (!username) return false;
      const users = this.loadUsers();
      const u = users.find((x) => x.username === username);
      if (u && (u.role === 'staff' || u.role === 'support')) {
        return Boolean(this.getActiveShift(username));
      }
      if (this.currentUser && this.currentUser.username === username) return true;
      const map = this.loadPresenceMap();
      const ts = Number(map[username] || 0);
      return ts > 0 && Date.now() - ts < 5 * 60 * 1000;
    }

    handleLogin(formData) {
      const identifier = String(formData.get('username') || '').trim().toLowerCase();
      const password = String(formData.get('password') || '');
      const users = this.loadUsers();
      const user = users.find(
        (u) =>
          u.username.toLowerCase() === identifier ||
          (u.contact && u.contact !== 'Chưa cập nhật' && u.contact.toLowerCase() === identifier)
      );

      if (!user || user.password !== password) {
        this.showAuthError('Sai tài khoản hoặc mật khẩu. Vui lòng kiểm tra lại.');
        return;
      }

      if (user.banned) {
        this.showAuthError('Tài khoản này đã bị khóa (Ban) do hành vi bất thường. Liên hệ quản trị viên oscalhaune1904@gmail.com.');
        return;
      }

      const guestCart = this.cart.slice();
      user.cart = this.mergeCartItems(user.cart || [], guestCart);
      this.saveUsers(users);

      this.currentUser = user;
      this.touchUserPresence(user.username);
      try {
        localStorage.setItem(SESSION_STORAGE_KEY, user.username);
      } catch {
        // Ignore storage error
      }

      this.cart = user.cart.map((item) => ({ ...item }));
      this.saveCart();
      this.renderCart();
      this.renderConsultHistory();
      this.updateAuthHeader();
      this.toggleAuthModal(false);
      this.renderAdminPage();
      if (this._pendingCartItem) {
        const pending = this._pendingCartItem;
        this._pendingCartItem = null;
        this.addToCart(pending.productId, pending.chosenColor, pending.qty);
      } else if (this._pendingConsultCompose) {
        this._pendingConsultCompose = false;
        this.showToast(`Xin chào ${user.username}! Đã sẵn sàng gửi yêu cầu tư vấn.`);
        this.toggleConsultHistoryModal(true);
        this.showConsultForm?.(true);
      } else {
        this.showToast(`Xin chào ${user.username}! Đăng nhập thành công.`);
      }
    }

    loadEmailConfig() {
      try {
        const raw = localStorage.getItem(EMAIL_CONFIG_STORAGE_KEY);
        return raw ? JSON.parse(raw) : { serviceId: '', templateId: '', publicKey: '' };
      } catch {
        return { serviceId: '', templateId: '', publicKey: '' };
      }
    }

    saveEmailConfig(cfg) {
      try {
        localStorage.setItem(EMAIL_CONFIG_STORAGE_KEY, JSON.stringify(cfg));
      } catch {
        // Ignore storage error
      }
    }

    async sendRealOtpEmail(email, code, username) {
      const cfg = this.loadEmailConfig();
      if (cfg.serviceId && cfg.templateId && cfg.publicKey) {
        const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            service_id: cfg.serviceId,
            template_id: cfg.templateId,
            user_id: cfg.publicKey,
           template_params: {
  to_email: email,
  to_name: username,
  passcode: code,
  time: new Date(Date.now() + 15 * 60 * 1000).toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
  }),
  otp_code: code,
  message: `Mã xác nhận khôi phục mật khẩu OSCAL GEAR của bạn là: ${code}`,
},

          }),
        });
        if (!res.ok) {
          throw new Error('Không gửi được email qua EmailJS. Vui lòng kiểm tra Service ID / Template ID / Public Key.');
        }
        return true;
      }

      if (/^https?:/i.test(window.location.protocol)) {
        const res = await fetch(`${this.assetPrefix}api/send-otp`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, code, username }),
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.ok) {
          return true;
        }
        throw new Error(data.error || 'Chưa cấu hình dịch vụ gửi Gmail trên máy chủ.');
      }

      throw new Error('Chưa cấu hình gửi Gmail thật (EmailJS). Vui lòng vào Trang Quản Trị -> Tài khoản & Nhật ký để nhập EmailJS Service ID / Template ID / Public Key.');
    }

    async handleForgotRequest(formData) {
      const username = String(formData.get('username') || '').trim();
      const contact = String(formData.get('contact') || '').trim();
      const users = this.loadUsers();
      const user = users.find((u) => u.username.toLowerCase() === username.toLowerCase());

      if (!user) {
        this.showAuthError('Không tìm thấy tài khoản với tên đăng nhập này.');
        return;
      }

      if (!/^[^\s@]+@gmail\.com$/i.test(contact) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)) {
        this.showAuthError('Vui lòng nhập đúng địa chỉ Gmail đã đăng ký để nhận mã xác nhận.');
        return;
      }

      const registeredContact = String(user.contact || '').trim().toLowerCase();
      const inputContact = contact.toLowerCase();
      const isOwnerMatch = user.username === ADMIN_USERNAME && inputContact === 'oscalhaune1904@gmail.com';
      if (!isOwnerMatch && (!registeredContact || registeredContact === 'chưa cập nhật' || registeredContact !== inputContact)) {
        this.showAuthError('Gmail không khớp với thông tin đã đăng ký của tài khoản.');
        return;
      }

      const code = String(Math.floor(100000 + Math.random() * 900000));
      const submitBtn = document.querySelector('#auth-forgot-request-form button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Đang gửi mã về Gmail...';
      }

      try {
        await this.sendRealOtpEmail(contact, code, user.username);
        this.pendingReset = { username: user.username, contact, code };
        this.renderAuthModal();
        this.showToast(`Đã gửi mã xác nhận tới ${contact}`);
      } catch (err) {
        this.showAuthError(err.message || 'Không thể gửi email xác nhận lúc này.');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Gửi mã xác nhận';
        }
      }
    }

    handleForgotReset(formData) {
      if (!this.pendingReset) return;
      const code = String(formData.get('code') || '').trim();
      const newPassword = String(formData.get('newPassword') || '');
      const confirmPassword = String(formData.get('confirmPassword') || '');

      if (code !== this.pendingReset.code) {
        this.showAuthError('Mã xác nhận không đúng. Vui lòng kiểm tra lại.');
        return;
      }
      if (newPassword.length < 6) {
        this.showAuthError('Mật khẩu mới phải có ít nhất 6 ký tự.');
        return;
      }
      if (newPassword !== confirmPassword) {
        this.showAuthError('Mật khẩu nhập lại không khớp.');
        return;
      }

      const users = this.loadUsers();
      const user = users.find((u) => u.username === this.pendingReset.username);
      if (!user) {
        this.showAuthError('Tài khoản không còn tồn tại.');
        return;
      }
      if (newPassword === user.password) {
        this.showAuthError('Mật khẩu mới không được trùng với mật khẩu cũ.');
        return;
      }
      user.password = newPassword;
      this.saveUsers(users);
      if (this.currentUser && this.currentUser.username === user.username) {
        this.currentUser = user;
      }
      this.pendingReset = null;
      this.authMode = 'login';
      this.renderAuthModal();
      const okBox = document.getElementById('auth-success');
      if (okBox) {
        okBox.textContent = 'Đặt lại mật khẩu thành công! Bạn có thể đăng nhập bằng mật khẩu mới.';
        okBox.style.display = 'block';
      }
      this.showToast('Đặt lại mật khẩu thành công!');
    }

    handleRegister(formData) {
      const username = String(formData.get('username') || '').trim();
      const contact = String(formData.get('contact') || '').trim();
      const password = String(formData.get('password') || '');
      const confirmPassword = String(formData.get('confirmPassword') || '');

      if (!/^[a-zA-Z0-9_.-]{3,24}$/.test(username)) {
        this.showAuthError('Tên đăng nhập 3–24 ký tự, chỉ gồm chữ, số, dấu gạch dưới hoặc dấu chấm.');
        return;
      }
      if (password.length < 6) {
        this.showAuthError('Mật khẩu phải có ít nhất 6 ký tự.');
        return;
      }
      if (password !== confirmPassword) {
        this.showAuthError('Mật khẩu nhập lại không khớp.');
        return;
      }

      const users = this.loadUsers();
      if (users.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
        this.showAuthError('Tên đăng nhập này đã tồn tại. Vui lòng chọn tên khác.');
        return;
      }

      const newUser = {
        username,
        password,
        contact: contact || 'Chưa cập nhật',
        role: 'user',
        banned: false,
        cart: this.cart.map((item) => ({ ...item })),
        createdAt: new Date().toLocaleString('vi-VN'),
      };
      users.push(newUser);
      this.saveUsers(users);

      this.currentUser = newUser;
      this.touchUserPresence(newUser.username);
      try {
        localStorage.setItem(SESSION_STORAGE_KEY, newUser.username);
      } catch {
        // Ignore storage error
      }

      this.saveCart();
      this.renderCart();
      this.renderConsultHistory();
      this.updateAuthHeader();
      this.toggleAuthModal(false);
      this.renderAdminPage();
      if (this._pendingCartItem) {
        const pending = this._pendingCartItem;
        this._pendingCartItem = null;
        this.addToCart(pending.productId, pending.chosenColor, pending.qty);
      } else if (this._pendingConsultCompose) {
        this._pendingConsultCompose = false;
        this.showToast(`Đăng ký thành công! Đã sẵn sàng gửi yêu cầu tư vấn.`);
        this.toggleConsultHistoryModal(true);
        this.showConsultForm?.(true);
      } else {
        this.showToast(`Đăng ký thành công! Giỏ hàng của ${newUser.username} đã được lưu.`);
      }
    }

    handleLogout() {
      this.saveCart();
      const prevUsername = this.currentUser?.username;
      this.clearUserPresence(prevUsername);
      this.currentUser = null;
      this.cart = [];
      try {
        localStorage.removeItem(SESSION_STORAGE_KEY);
        localStorage.removeItem(CART_STORAGE_KEY);
      } catch {
        // Ignore storage error
      }
      this.renderCart();
      this.renderConsultHistory();
      this.updateAuthHeader();
      this.toggleAuthModal(false);
      this.toggleAdminModal(false);
      this.renderAdminPage();
      this.showToast('Đã đăng xuất tài khoản.');
    }

    renderAdminPage() {
      const root = document.getElementById('admin-page-root');
      if (!root) return;
      if (!this.isLocalOrigin() && !window.__OSCAL_WP_ADMIN__) {
        root.innerHTML = `
          <div style="max-width:460px;margin:40px auto;text-align:center;padding:24px;border-radius:16px;background:#fff;border:1px solid #f4a8c0;">
            <h2 style="font-size:1.2rem;font-weight:800;color:#db2777;margin-bottom:8px;">Trang Quản Trị chỉ hoạt động ở Local</h2>
            <p style="font-size:0.88rem;color:#58434c;margin-bottom:16px;">Vì lý do bảo mật, Trang Quản Trị đã được tách riêng về máy Local và không thể truy cập trên trang web deploy.</p>
            <a href="index.html" class="btn btn-primary">Quay về cửa hàng</a>
          </div>
        `;
        return;
      }
      this.adminBody = root;

      if (!this._adminLockOnLeaveBound) {
        this._adminLockOnLeaveBound = true;
        try {
          sessionStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
          if (sessionStorage.getItem('oscal_gear_admin_return_v1') === '1') {
            sessionStorage.removeItem('oscal_gear_admin_return_v1');
            if (!this.currentUser) {
              this.adminUnlocked = true;
            }
          }
        } catch {}
        window.addEventListener('pagehide', () => {
          this.adminUnlocked = false;
        });
      }

      if (this.currentUser) {
        this.adminUnlocked = false;
        root.innerHTML = `
          <div style="max-width:440px;margin:20px auto;text-align:center;">
            <h2 style="font-size:1.2rem;font-weight:800;color:var(--status-danger);margin-bottom:8px;">Không thể truy cập Trang Quản Trị</h2>
            <p style="font-size:0.88rem;color:var(--text-body);margin-bottom:16px;">
              Bạn đang đăng nhập tài khoản <strong>${escapeHtml(this.currentUser.username)}</strong>. Theo quy định bảo mật, bạn bắt buộc phải <strong>không đăng nhập tài khoản nào</strong> mới có thể mở Trang Quản Trị.
            </p>
            <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
              <button type="button" id="admin-force-logout-btn" class="btn btn-primary">Đăng xuất tài khoản ngay</button>
              <a href="index.html" class="btn btn-secondary">Quay về cửa hàng</a>
            </div>
          </div>
        `;
        document.getElementById('admin-force-logout-btn')?.addEventListener('click', () => {
          this.handleLogout();
        });
        return;
      }

      const topActions = document.getElementById('admin-top-actions');
      const heroHeader = document.querySelector('.admin-hero-header');
      document.body.classList.toggle('admin-vault-fullscreen', !this.isAdmin() && !this.currentUser);
      if (!this.isAdmin()) {
        if (heroHeader) heroHeader.style.display = 'none';
        if (topActions) {
          topActions.hidden = true;
          topActions.innerHTML = '';
        }
        root.style.border = 'none';
        root.style.background = 'transparent';
        root.style.padding = '0';
        root.innerHTML = `
          <div class="admin-vault-stage">
            <div class="admin-vault-hero">
              <h1>Bảng điều khiển Quản trị OSCAL GEAR</h1>
              <p>Quản lý tổng quan doanh thu, sản phẩm, mã giảm giá, đơn hàng và phân quyền.</p>
            </div>
            <div class="admin-vault-card">
              <div class="vault-top-meta">
                <span class="vault-status"><span class="vault-dot"></span> VAULT ARMED &bull; OWNER ONLY</span>
                <span class="vault-node-pill">OSCAL-01 &bull; MODE-WDIX</span>
              </div>
              <h2 class="vault-title">Mở Khóa Trang Quản Trị</h2>
              <p class="vault-desc">Kênh điều khiển tách biệt hoàn toàn với tài khoản khách hàng. Hệ thống tự động niêm phong và khóa lại ngay khi bạn thoát hoặc tải lại trang.</p>
              <div id="admin-page-login-err" class="auth-error" hidden style="margin-bottom:12px;"></div>
              <div id="admin-page-login-form">
                <div class="vault-label-row">
                  <label for="admin-login-pin">Khóa bí mật Quản trị</label>
                  <span class="vault-autolock-tag">AUTO-LOCK: ON RELOAD</span>
                </div>
                <div class="vault-input-wrap">
                  <span class="vault-input-icon" aria-hidden="true">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                  </span>
                  <input id="admin-login-pin" class="vault-pin-masked" type="text" inputmode="text" placeholder="Nhập Khóa bí mật..." autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" data-lpignore="true" data-1p-ignore="true">
                  <button type="button" id="admin-vault-eye-btn" class="pw-toggle-btn" aria-label="Hiện hoặc ẩn khóa bí mật" aria-pressed="false" title="Hiện / Ẩn khóa bí mật">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  </button>
                </div>
                <button type="button" id="admin-vault-unlock-btn" class="vault-unlock-btn">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/></svg>
                  <span>Mở khóa Trang Quản trị</span>
                </button>
              </div>
              <div class="vault-bottom-meta">
                <span>ENCRYPTION: AES-256-GCM</span>
                <span>ACCESS: RESTRICTED</span>
              </div>
            </div>
          </div>
        `;

        const unlockAdmin = (providedKey) => {
          const errEl = document.getElementById('admin-page-login-err');
          if (this.adminLockUntil && Date.now() < this.adminLockUntil) {
            const sec = Math.ceil((this.adminLockUntil - Date.now()) / 1000);
            if (errEl) {
              errEl.textContent = `Bạn đã nhập sai quá 3 lần. Vui lòng thử lại sau ${sec} giây.`;
              errEl.hidden = false;
            }
            return;
          }

          const expectedPin = this.getAdminPin();
          if (String(providedKey || '').trim() !== expectedPin) {
            this.adminFailCount = (this.adminFailCount || 0) + 1;
            if (this.adminFailCount >= 3) {
              this.adminLockUntil = Date.now() + 60 * 1000;
              this.adminFailCount = 0;
            }
            if (errEl) {
              errEl.textContent = 'Khóa bí mật không chính xác.';
              errEl.hidden = false;
            }
            return;
          }

          this.adminFailCount = 0;
          const curtain = document.getElementById('oscal-page-transition');
          const labelEl = document.getElementById('oscal-transition-label');
          if (labelEl) labelEl.textContent = 'Đang vào Bảng điều khiển Quản trị...';
          if (curtain) {
            curtain.classList.add('active');
            setTimeout(() => {
              this.adminUnlocked = true;
              this.renderAdminPage();
              this.showToast('Đã mở khóa Trang Quản trị!');
              setTimeout(() => curtain.classList.remove('active'), 120);
            }, 220);
          } else {
            this.adminUnlocked = true;
            this.renderAdminPage();
            this.showToast('Đã mở khóa Trang Quản trị!');
          }
        };

        const pinInput = document.getElementById('admin-login-pin');
        const eyeBtn = document.getElementById('admin-vault-eye-btn');
        eyeBtn?.addEventListener('click', () => {
          if (!pinInput) return;
          const isMasked = pinInput.classList.contains('vault-pin-masked');
          pinInput.classList.toggle('vault-pin-masked', !isMasked);
          eyeBtn.setAttribute('aria-pressed', String(isMasked));
        });
        document.getElementById('admin-vault-unlock-btn')?.addEventListener('click', () => {
          unlockAdmin(pinInput?.value || '');
        });
        pinInput?.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            unlockAdmin(pinInput.value || '');
          }
        });
        return;
      }

      if (heroHeader) heroHeader.style.display = 'flex';
      root.style.border = '';
      root.style.background = '';
      root.style.padding = '';
      this.renderAdminModal();
      if (topActions) {
        topActions.hidden = false;
        topActions.innerHTML = `
          <button type="button" id="admin-visual-edit-btn" class="studio-btn-edit">&#9998; Sửa trang web</button>
          <button type="button" id="admin-self-edit-btn" class="studio-btn-edit" style="background:var(--bg-elevated);color:var(--text-main);border-color:var(--pink);">&#9998; Sửa trang quản trị</button>
          <button type="button" id="admin-publish-deploy-btn" class="studio-btn-edit" style="background:linear-gradient(135deg,#ec4899,#f43f5e);color:#fff;border-color:transparent;">&#9729; Đồng bộ lên Web Deploy</button>
        `;
        document.getElementById('admin-visual-edit-btn')?.addEventListener('click', () => {
          try { sessionStorage.setItem(VISUAL_EDIT_SESSION_KEY, '1'); } catch {}
          window.location.href = `${this.assetPrefix}index.html`;
        });
        document.getElementById('admin-self-edit-btn')?.addEventListener('click', () => {
          this.toggleAdminSelfEditMode(!this._adminSelfEdit);
        });
        document.getElementById('admin-publish-deploy-btn')?.addEventListener('click', async () => {
          const btn = document.getElementById('admin-publish-deploy-btn');
          if (btn) {
            btn.disabled = true;
            btn.textContent = 'Đang đồng bộ...';
          }
          const result = await this.publishGlobalSiteConfig();
          if (btn) {
            btn.disabled = false;
            btn.innerHTML = '&#9729; Đồng bộ lên Web Deploy';
          }
          if (result.ok) {
            this.showToast(
              result.pushed
                ? 'Đã lưu & đẩy thay đổi lên GitHub! Web deploy sẽ tự động cập nhật.'
                : result.detail || 'Đã lưu site-config.json thành công!'
            );
          } else {
            this.showToast(result.error || 'Không thể đồng bộ. Hãy chạy bằng start-admin.bat.');
          }
        });
      }
      this.applyAdminStudioOverrides();
      if (this._adminSelfEdit) {
        this.bindAdminStudioEditableNodes();
      }
      if (!this._adminAutoSyncTimer && /^https?:/i.test(window.location.protocol)) {
        this._adminAutoSyncTimer = setInterval(() => {
          if (document.getElementById('admin-page-root') && this.isAdmin()) {
            this.syncStoreDataFromCloud(false);
          }
        }, 15000);
      }
    }

    loadAdminTextOverrides() {
      try {
        const raw = localStorage.getItem(ADMIN_TEXT_STORAGE_KEY);
        return raw ? JSON.parse(raw) : {};
      } catch {
        return {};
      }
    }

    saveAdminTextOverrides(map) {
      try {
        localStorage.setItem(ADMIN_TEXT_STORAGE_KEY, JSON.stringify(map || {}));
      } catch {}
    }

    loadAdminLayoutOverrides() {
      try {
        const raw = localStorage.getItem(ADMIN_LAYOUT_STORAGE_KEY);
        return raw ? JSON.parse(raw) : {};
      } catch {
        return {};
      }
    }

    saveAdminLayoutOverrides(map) {
      try {
        localStorage.setItem(ADMIN_LAYOUT_STORAGE_KEY, JSON.stringify(map || {}));
      } catch {}
    }

    getAdminEditableElements() {
      const selectors = [
        '.admin-live-pill',
        '.admin-hero-header h1',
        '.admin-hero-header .section-subtitle',
        '.cmd-tab-pill',
        '.cmd-panel-title',
        '.cmd-panel-sub',
        '.cmd-kpi-card-label',
        '.admin-data-table th',
        '.cmd-alert-head > span:first-child',
        '.admin-cmd-header .header-btn',
      ];
      const nodes = [];
      const seen = new Set();
      selectors.forEach((sel) => {
        document.querySelectorAll(sel).forEach((el) => {
          if (seen.has(el) || el.closest('#admin-top-actions') || el.closest('#admin-studio-bar')) return;
          seen.add(el);
          const key = `${sel}::${el.dataset.adminTab || el.id || el.textContent.trim().slice(0, 28)}`;
          el.dataset.adminEditKey = key;
          nodes.push(el);
        });
      });
      return nodes;
    }

    applyAdminStudioOverrides() {
      if (!document.getElementById('admin-page-root')) return;
      const textMap = this.loadAdminTextOverrides();
      this.getAdminEditableElements().forEach((el) => {
        const k = el.dataset.adminEditKey;
        const val = typeof textMap[k] === 'string' ? textMap[k].trim() : '';
        if (k && val) {
          if (
            el.classList.contains('cmd-tab-pill') &&
            (val.startsWith('Sản phẩm & Mã giảm') || val.startsWith('Tài khoản & Nhật ký'))
          ) {
            return;
          }
          el.textContent = textMap[k];
        }
      });

      const layout = this.loadAdminLayoutOverrides();
      const headerInner = document.querySelector('.admin-cmd-header > .header-inner');
      if (headerInner && Array.isArray(layout.headerOrder)) {
        const map = {
          left: headerInner.querySelector('.admin-header-left'),
          search: headerInner.querySelector('.admin-header-search'),
          actions: headerInner.querySelector('.header-actions'),
        };
        layout.headerOrder.forEach((k) => {
          if (map[k]) headerInner.appendChild(map[k]);
        });
      }

      const tabsBar = document.querySelector('.cmd-tabs-bar');
      if (tabsBar && Array.isArray(layout.tabOrder)) {
        layout.tabOrder.forEach((tabId) => {
          const btn = tabsBar.querySelector(`.cmd-tab-pill[data-admin-tab="${tabId}"]`);
          if (btn) tabsBar.appendChild(btn);
        });
      }

      const mainGrid = document.querySelector('.cmd-main-3grid');
      if (mainGrid && Array.isArray(layout.panelOrder)) {
        const panels = Array.from(mainGrid.children);
        layout.panelOrder.forEach((idxStr) => {
          const p = panels[Number(idxStr)];
          if (p) mainGrid.appendChild(p);
        });
      }
    }

    bindAdminStudioEditableNodes() {
      this.getAdminEditableElements().forEach((el) => {
        el.setAttribute('contenteditable', 'true');
        el.setAttribute('spellcheck', 'false');
        if (!el.dataset.veAdminBound) {
          el.dataset.veAdminBound = '1';
          el.addEventListener('click', (e) => {
            if (!this._adminSelfEdit) return;
            e.preventDefault();
            e.stopPropagation();
          });
          el.addEventListener('focus', () => {
            if (el.hasAttribute('draggable')) el.setAttribute('draggable', 'false');
          });
          const persist = () => {
            const k = el.dataset.adminEditKey;
            if (!k) return;
            const m = this.loadAdminTextOverrides();
            m[k] = el.textContent.trim();
            this.saveAdminTextOverrides(m);
          };
          el.addEventListener('input', persist);
          el.addEventListener('blur', () => {
            persist();
            if (this._adminSelfEdit && el.classList.contains('cmd-tab-pill')) {
              el.setAttribute('draggable', 'true');
            }
          });
        }
      });

      const makeDraggableContainer = (container, itemSelector, getKey, onReorder) => {
        if (!container) return;
        let dragSrc = null;
        container.querySelectorAll(itemSelector).forEach((item) => {
          item.setAttribute('draggable', 'true');
          item.style.cursor = 'grab';
          if (item.dataset.veDragBound) return;
          item.dataset.veDragBound = '1';
          item.addEventListener('dragstart', (e) => {
            if (!this._adminSelfEdit) return;
            dragSrc = item;
            item.style.opacity = '0.5';
            if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
          });
          item.addEventListener('dragend', () => {
            item.style.opacity = '';
          });
          item.addEventListener('dragover', (e) => {
            if (!this._adminSelfEdit) return;
            e.preventDefault();
          });
          item.addEventListener('drop', (e) => {
            if (!this._adminSelfEdit || !dragSrc || dragSrc === item) return;
            e.preventDefault();
            const children = Array.from(container.children);
            const fromI = children.indexOf(dragSrc);
            const toI = children.indexOf(item);
            if (fromI < toI) container.insertBefore(dragSrc, item.nextSibling);
            else container.insertBefore(dragSrc, item);
            onReorder(Array.from(container.querySelectorAll(itemSelector)).map(getKey));
            this.showToast('Đã lưu vị trí mới trong Trang Quản trị!');
          });
        });
      };

      const headerInner = document.querySelector('.admin-cmd-header > .header-inner');
      if (headerInner) {
        headerInner.querySelector('.admin-header-left')?.setAttribute('data-hdr-key', 'left');
        headerInner.querySelector('.admin-header-search')?.setAttribute('data-hdr-key', 'search');
        headerInner.querySelector('.header-actions')?.setAttribute('data-hdr-key', 'actions');
        makeDraggableContainer(headerInner, '[data-hdr-key]', (el) => el.dataset.hdrKey, (order) => {
          const lay = this.loadAdminLayoutOverrides();
          lay.headerOrder = order;
          this.saveAdminLayoutOverrides(lay);
        });
      }

      const tabsBar = document.querySelector('.cmd-tabs-bar');
      makeDraggableContainer(tabsBar, '.cmd-tab-pill', (el) => el.dataset.adminTab, (order) => {
        const lay = this.loadAdminLayoutOverrides();
        lay.tabOrder = order;
        this.saveAdminLayoutOverrides(lay);
      });

      const mainGrid = document.querySelector('.cmd-main-3grid');
      if (mainGrid) {
        Array.from(mainGrid.children).forEach((el, i) => el.setAttribute('data-panel-idx', String(i)));
        makeDraggableContainer(mainGrid, '[data-panel-idx]', (el) => el.dataset.panelIdx, (order) => {
          const lay = this.loadAdminLayoutOverrides();
          lay.panelOrder = order;
          this.saveAdminLayoutOverrides(lay);
        });
      }
    }

    toggleAdminSelfEditMode(active) {
      this._adminSelfEdit = Boolean(active);
      const btn = document.getElementById('admin-self-edit-btn');
      if (btn) btn.textContent = this._adminSelfEdit ? '✓ Lưu trang quản trị' : '✎ Sửa trang quản trị';

      let bar = document.getElementById('admin-studio-bar');
      if (this._adminSelfEdit) {
        document.body.classList.add('visual-edit-mode');
        this.bindAdminStudioEditableNodes();
        if (!bar) {
          document.body.insertAdjacentHTML(
            'beforeend',
            `<div id="admin-studio-bar" class="visual-editor-bar">
              <span class="ve-live-dot" aria-hidden="true"></span>
              <strong>Admin Studio</strong>
              <span>Bấm chữ để sửa &bull; Kéo thả thanh tiêu đề, tab &amp; khung bảng</span>
              <button type="button" id="admin-studio-reset-btn" class="admin-action-btn danger">Khôi phục</button>
              <button type="button" id="admin-studio-done-btn" class="studio-btn-edit" style="padding:6px 14px;">Lưu &amp; Thoát</button>
            </div>`
          );
          document.getElementById('admin-studio-reset-btn')?.addEventListener('click', () => {
            try {
              localStorage.removeItem(ADMIN_TEXT_STORAGE_KEY);
              localStorage.removeItem(ADMIN_LAYOUT_STORAGE_KEY);
            } catch {}
            this.toggleAdminSelfEditMode(false);
            this.renderAdminPage();
            this.showToast('Đã khôi phục giao diện Trang Quản trị mặc định!');
          });
          document.getElementById('admin-studio-done-btn')?.addEventListener('click', () => {
            this.toggleAdminSelfEditMode(false);
          });
        }
        this.showToast('Đã bật chế độ Sửa Trang Quản trị — bấm chữ hoặc kéo thả vị trí thanh tiêu đề!');
      } else {
        document.body.classList.remove('visual-edit-mode');
        this.getAdminEditableElements().forEach((el) => {
          el.removeAttribute('contenteditable');
          el.removeAttribute('spellcheck');
          el.style.outline = '';
          el.style.borderRadius = '';
        });
        document.querySelectorAll('[draggable="true"]').forEach((el) => {
          if (!el.classList.contains('admin-prod-card')) {
            el.removeAttribute('draggable');
            el.style.cursor = '';
          }
        });
        bar?.remove();
        this.renderAdminModal();
        this.applyAdminStudioOverrides();
        this.showToast('Đã lưu chỉnh sửa Trang Quản trị!');
      }
    }

    mergeListByKey(localList, remoteList, keyField) {
      const map = new Map();
      (Array.isArray(localList) ? localList : []).forEach((item) => {
        if (item && item[keyField]) map.set(String(item[keyField]), item);
      });
      (Array.isArray(remoteList) ? remoteList : []).forEach((item) => {
        if (!item || !item[keyField]) return;
        const k = String(item[keyField]);
        const prev = map.get(k);
        map.set(k, prev ? { ...prev, ...item } : item);
      });
      return Array.from(map.values());
    }

    async syncStoreDataFromCloud(forceRender = false) {
      if (!/^https?:/i.test(window.location.protocol)) return;
      try {
        const res = await fetch(`${this.assetPrefix}api/store-sync?t=${Date.now()}`);
        if (!res.ok) return;
        const data = await res.json();
        if (!data || typeof data !== 'object') return;
        const prevOrderCount = this.loadOrders().length;
        const prevUserCount = this.loadUsers().length;
        const prevConsultCount = this.loadConsults().length;
        let hasChanges = false;
        this._isCloudPulling = true;
        try {
          if (Array.isArray(data.orders)) {
            const mergedOrders = this.mergeListByKey(this.loadOrders(), data.orders, 'orderCode');
            if (JSON.stringify(mergedOrders) !== JSON.stringify(this.loadOrders())) {
              localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(mergedOrders));
              hasChanges = true;
            }
          }
          if (Array.isArray(data.users)) {
            const mergedUsers = this.mergeListByKey(this.loadUsers(), data.users, 'username');
            if (JSON.stringify(mergedUsers) !== JSON.stringify(this.loadUsers())) {
              localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(mergedUsers));
              hasChanges = true;
            }
          }
          if (Array.isArray(data.consults)) {
            const mergedConsults = this.mergeListByKey(this.loadConsults(), data.consults, 'code');
            if (JSON.stringify(mergedConsults) !== JSON.stringify(this.loadConsults())) {
              localStorage.setItem(CONSULT_STORAGE_KEY, JSON.stringify(mergedConsults));
              hasChanges = true;
            }
          }
          if (Array.isArray(data.feedbacks)) {
            const mergedFeedbacks = this.mergeListByKey(this.loadFeedbacks(), data.feedbacks, 'code');
            if (JSON.stringify(mergedFeedbacks) !== JSON.stringify(this.loadFeedbacks())) {
              localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(mergedFeedbacks));
              hasChanges = true;
            }
          }
          if (Array.isArray(data.shifts)) {
            const mergedShifts = this.mergeListByKey(this.loadShiftAssignments(), data.shifts, 'id');
            if (JSON.stringify(mergedShifts) !== JSON.stringify(this.loadShiftAssignments())) {
              localStorage.setItem(SHIFTS_STORAGE_KEY, JSON.stringify(mergedShifts));
              hasChanges = true;
            }
          }
          if (Array.isArray(data.attendance)) {
            const mergedAtt = this.mergeListByKey(this.loadAttendance(), data.attendance, 'id');
            if (JSON.stringify(mergedAtt) !== JSON.stringify(this.loadAttendance())) {
              localStorage.setItem(ATTENDANCE_STORAGE_KEY, JSON.stringify(mergedAtt));
              hasChanges = true;
            }
          }
          if (data.bonusHours && typeof data.bonusHours === 'object') {
            const mergedBonus = { ...this.loadBonusHours(), ...data.bonusHours };
            if (JSON.stringify(mergedBonus) !== JSON.stringify(this.loadBonusHours())) {
              localStorage.setItem('oscal_gear_payroll_bonus_hours_v1', JSON.stringify(mergedBonus));
              hasChanges = true;
            }
          }
          if (Array.isArray(data.teamChat)) {
            const mergedChat = this.mergeListByKey(this.loadTeamChat(), data.teamChat, 'id').slice(-100);
            if (JSON.stringify(mergedChat) !== JSON.stringify(this.loadTeamChat())) {
              localStorage.setItem(TEAM_CHAT_STORAGE_KEY, JSON.stringify(mergedChat));
              hasChanges = true;
            }
          }
        } finally {
          this._isCloudPulling = false;
        }
        this.updateConsultCount();
        if (hasChanges && this.authModal?.classList.contains('open')) {
          this.renderAuthModal();
        }
        if (forceRender || (hasChanges && document.getElementById('admin-page-root') && this.isAdmin())) {
          this.renderAdminModal();
          const newOrders = this.loadOrders().length - prevOrderCount;
          const newUsers = this.loadUsers().length - prevUserCount;
          const newConsults = this.loadConsults().length - prevConsultCount;
          if (!forceRender && (newOrders > 0 || newUsers > 0 || newConsults > 0)) {
            const parts = [];
            if (newOrders > 0) parts.push(`+${newOrders} đơn hàng`);
            if (newUsers > 0) parts.push(`+${newUsers} tài khoản`);
            if (newConsults > 0) parts.push(`+${newConsults} tư vấn`);
            this.showToast(`Đồng bộ mới từ web deploy: ${parts.join(', ')}!`);
          }
        }
      } catch {
        // Ignore offline/network errors
      }
    }

    scheduleStoreDataSync(mode = 'merge') {
      if (!/^https?:/i.test(window.location.protocol)) return;
      clearTimeout(this._storeSyncTimer);
      this._storeSyncTimer = setTimeout(() => {
        this.pushStoreDataToCloud(mode);
      }, 350);
    }

    async pushStoreDataToCloud(mode = 'merge') {
      if (!/^https?:/i.test(window.location.protocol)) return false;
      try {
        const res = await fetch(`${this.assetPrefix}api/store-sync`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mode,
            orders: this.loadOrders(),
            users: this.loadUsers(),
            consults: this.loadConsults(),
            feedbacks: this.loadFeedbacks(),
            shifts: this.loadShiftAssignments(),
            attendance: this.loadAttendance(),
            bonusHours: this.loadBonusHours(),
            teamChat: this.loadTeamChat(),
          }),
        });
        return res.ok;
      } catch {
        return false;
      }
    }

    async syncGlobalSiteConfigOnLoad() {
      if (document.getElementById('admin-page-root')) return;
      if (!/^https?:/i.test(window.location.protocol)) return;
      let isEditing = false;
      try { isEditing = sessionStorage.getItem(VISUAL_EDIT_SESSION_KEY) === '1'; } catch {}
      if (isEditing) return;

      try {
        let cfg = null;
        const res = await fetch(`${this.assetPrefix}site-config.json?t=${Date.now()}`);
        if (res.ok) cfg = await res.json();
        if (!cfg || Object.keys(cfg).length === 0) {
          const apiRes = await fetch(`${this.assetPrefix}api/site-config`);
          if (apiRes.ok) cfg = await apiRes.json();
        }
        if (!cfg || typeof cfg !== 'object' || Object.keys(cfg).length === 0) return;

        if (cfg.productOverrides) localStorage.setItem(PRODUCTS_OVERRIDE_STORAGE_KEY, JSON.stringify(cfg.productOverrides));
        if (cfg.customProducts) localStorage.setItem(CUSTOM_PRODUCTS_STORAGE_KEY, JSON.stringify(cfg.customProducts));
        if (cfg.customArticles) localStorage.setItem(CUSTOM_ARTICLES_STORAGE_KEY, JSON.stringify(cfg.customArticles));
        if (cfg.productOrder) localStorage.setItem(PRODUCT_ORDER_STORAGE_KEY, JSON.stringify(cfg.productOrder));
        if (cfg.siteOverrides) localStorage.setItem(SITE_OVERRIDES_STORAGE_KEY, JSON.stringify(cfg.siteOverrides));
        if (cfg.visualText) localStorage.setItem(VISUAL_TEXT_STORAGE_KEY, JSON.stringify(cfg.visualText));
        if (cfg.visualImages) localStorage.setItem(VISUAL_IMAGE_STORAGE_KEY, JSON.stringify(cfg.visualImages));
        if (cfg.coupons) localStorage.setItem(COUPONS_STORAGE_KEY, JSON.stringify(cfg.coupons));
        if (cfg.adminText) localStorage.setItem(ADMIN_TEXT_STORAGE_KEY, JSON.stringify(cfg.adminText));
        if (cfg.adminLayout) localStorage.setItem(ADMIN_LAYOUT_STORAGE_KEY, JSON.stringify(cfg.adminLayout));

        this.applyProductOverrides();
        this.filterAndSortProducts();
        this.renderHeroNewDrop();
        this.renderHeroPromoCard();
        this.applyVisualTextOverrides();
        this.renderDynamicArticlePage();
      } catch {
        // Ignore offline/network errors
      }
    }

    collectFullSiteConfig() {
      const readJson = (k, fallback) => {
        try {
          const r = localStorage.getItem(k);
          return r ? JSON.parse(r) : fallback;
        } catch {
          return fallback;
        }
      };
      return {
        updatedAt: new Date().toISOString(),
        productOverrides: readJson(PRODUCTS_OVERRIDE_STORAGE_KEY, {}),
        customProducts: readJson(CUSTOM_PRODUCTS_STORAGE_KEY, []),
        customArticles: readJson(CUSTOM_ARTICLES_STORAGE_KEY, {}),
        productOrder: readJson(PRODUCT_ORDER_STORAGE_KEY, []),
        siteOverrides: readJson(SITE_OVERRIDES_STORAGE_KEY, {}),
        visualText: readJson(VISUAL_TEXT_STORAGE_KEY, {}),
        visualImages: readJson(VISUAL_IMAGE_STORAGE_KEY, {}),
        coupons: readJson(COUPONS_STORAGE_KEY, {}),
        adminText: readJson(ADMIN_TEXT_STORAGE_KEY, {}),
        adminLayout: readJson(ADMIN_LAYOUT_STORAGE_KEY, {}),
      };
    }

    async publishGlobalSiteConfig() {
      const payload = this.collectFullSiteConfig();
      if (/^https?:/i.test(window.location.protocol)) {
        try {
          const res = await fetch(`${this.assetPrefix}api/site-config`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });
          const data = await res.json().catch(() => ({}));
          if (res.ok && data.ok) {
            return {
              ok: true,
              mode: data.mode || 'cloud',
              pushed: Boolean(data.pushed),
              detail: data.detail || '',
            };
          }
          return { ok: false, error: data.error || 'Chưa cấu hình GITHUB_TOKEN/GITHUB_REPO' };
        } catch (err) {
          return { ok: false, error: err.message };
        }
      }
      return { ok: false, error: 'Đang chạy file cục bộ (chưa deploy lên Vercel).' };
    }

    getVisualEditableTextNodes() {
      if (document.getElementById('admin-page-root')) return [];
      const selectors = [
        '.top-bar-inner span',
        '.nav-links a',
        '.header-btn span:not(.cart-badge):not(.theme-dot)',
        '.hero-dir-title',
        '.dir-link span',
        '.signature-stamp',
        '#hero-title',
        '.hero-center p',
        '.hero-stat strong',
        '.hero-stat span',
        '.hero-center .btn',
        '.drop-item-title',
        '.drop-item-price',
        '.drop-detail',
        '.section-title',
        '.section-subtitle',
        '.filter-group-title',
        '.filter-pill span',
        '.quick-tag-btn',
        '#reset-filters-btn',
        '.product-category',
        '.stock-status',
        '.product-card .product-title a',
        '.product-card .product-badge',
        '.product-card .product-sku-tag',
        '.product-specs li',
        '.price-current',
        '.price-old',
        '.add-cart-btn',
        '.pdp-grid h1',
        '.pdp-grid p',
        '.news-cat',
        '.news-title a',
        '.news-excerpt',
        '.news-source-tag',
        '.news-card-foot a',
        '.news-related-bar a',
        '.article-header h1',
        '.article-byline span',
        '.article-callout',
        '.article-prose h2',
        '.article-prose p',
        '.article-prose li',
        '.article-faq summary',
        '.article-faq p',
        '.sidebar-box h3',
        '.sidebar-box a',
        '.spec-table th',
        '.spec-table td',
        '.faq-item summary',
        '.faq-item p',
        '.contact-card h2',
        '.contact-card h3',
        '.contact-card p',
        '.contact-card li',
        '.contact-card label',
        '.contact-card button[type="submit"]',
        '.footer-col h3',
        '.footer-col a',
        '.footer-col p',
        '.footer-col li',
        '.footer-bottom span',
      ];
      const seen = new Set();
      const nodes = [];
      document.querySelectorAll(selectors.join(',')).forEach((el, idx) => {
        if (seen.has(el) || el.closest('#visual-editor-bar') || el.closest('.ve-studio-badge')) return;
        seen.add(el);
        if (!el.dataset.veKey) {
          const prodCard = el.closest('.product-card');
          if (prodCard && el.matches('.product-title a')) {
            el.dataset.veKey = `prod-title:${prodCard.dataset.id}`;
          } else if (prodCard && el.matches('.product-badge')) {
            el.dataset.veKey = `prod-badge:${prodCard.dataset.id}`;
          } else if (prodCard && el.matches('.add-cart-btn')) {
            el.dataset.veKey = `prod-btn:${prodCard.dataset.id}`;
          } else {
            el.dataset.veKey = `txt:${idx}:${el.tagName}:${el.className || ''}`;
          }
        }
        nodes.push(el);
      });
      return nodes;
    }

    applyVisualTextOverrides() {
      if (document.getElementById('admin-page-root')) return;
      try {
        const textMap = JSON.parse(localStorage.getItem(VISUAL_TEXT_STORAGE_KEY) || '{}');
        this.getVisualEditableTextNodes().forEach((el) => {
          const key = el.dataset.veKey;
          if (key && typeof textMap[key] === 'string') {
            el.textContent = textMap[key];
          }
        });
        const imgMap = JSON.parse(localStorage.getItem(VISUAL_IMAGE_STORAGE_KEY) || '{}');
        document.querySelectorAll('img').forEach((img, idx) => {
          if (img.closest('.product-card') || img.closest('.hero-banner-wrap')) return;
          const key = img.dataset.veImgKey || `page-img:${idx}`;
          if (imgMap[key]) img.src = imgMap[key];
        });
      } catch {}
    }

    initVisualEditorIfActive() {
      if (document.getElementById('admin-page-root')) return;
      let active = false;
      try { active = sessionStorage.getItem(VISUAL_EDIT_SESSION_KEY) === '1'; } catch {}
      if (!active) return;

      document.body.classList.add('visual-edit-mode');

      // 1. Inline text & button editing
      const saveTextNode = (el) => {
        try {
          const map = JSON.parse(localStorage.getItem(VISUAL_TEXT_STORAGE_KEY) || '{}');
          map[el.dataset.veKey] = el.textContent;
          localStorage.setItem(VISUAL_TEXT_STORAGE_KEY, JSON.stringify(map));
        } catch {}
      };

      this.getVisualEditableTextNodes().forEach((el) => {
        el.setAttribute('data-ve-text', '1');
        el.setAttribute('contenteditable', 'true');
        el.setAttribute('spellcheck', 'false');
        el.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
        });
        el.addEventListener('input', () => saveTextNode(el));
        el.addEventListener('blur', () => saveTextNode(el));
      });

      // 2. Click-to-replace for ALL images on the page
      const attachImgBtn = (wrap, currentImgEl, onSaveImg) => {
        if (!wrap || !currentImgEl || wrap.querySelector('.ve-img-edit-btn')) return;
        wrap.setAttribute('data-ve-img-wrap', '1');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 've-img-edit-btn';
        btn.textContent = 'Đổi ảnh';
        const fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.accept = 'image/*';
        fileInput.hidden = true;
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          fileInput.click();
        });
        fileInput.addEventListener('change', async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          const dataUrl = await this.compressImageFile(file, 900);
          currentImgEl.src = dataUrl;
          onSaveImg(dataUrl);
          this.showToast('Đã cập nhật hình ảnh!');
        });
        wrap.appendChild(btn);
        wrap.appendChild(fileInput);
      };

      const heroWrap = document.querySelector('.hero-banner-wrap');
      const heroImg = heroWrap?.querySelector('img');
      attachImgBtn(heroWrap, heroImg, (dataUrl) => {
        const siteOv = this.loadSiteOverrides();
        siteOv.heroImage = dataUrl;
        this.saveSiteOverrides(siteOv);
      });

      document.querySelectorAll('.product-card').forEach((card) => {
        const id = card.dataset.id;
        const thumb = card.querySelector('.product-thumb');
        const img = thumb?.querySelector('img');
        attachImgBtn(thumb, img, (dataUrl) => {
          const ov = this.loadProductOverrides();
          ov[id] = { ...(ov[id] || {}), image: dataUrl };
          this.saveProductOverrides(ov);
          this.applyProductOverrides();
        });
      });

      document.querySelectorAll('img').forEach((img, idx) => {
        if (img.closest('.product-card') || img.closest('.hero-banner-wrap')) return;
        const wrap = img.parentElement;
        const key = `page-img:${idx}`;
        img.dataset.veImgKey = key;
        attachImgBtn(wrap, img, (dataUrl) => {
          try {
            const map = JSON.parse(localStorage.getItem(VISUAL_IMAGE_STORAGE_KEY) || '{}');
            map[key] = dataUrl;
            localStorage.setItem(VISUAL_IMAGE_STORAGE_KEY, JSON.stringify(map));
          } catch {}
        });
      });

      // 3. Direct Drag & Drop reordering on storefront product grid
      const grid = document.getElementById('product-grid');
      let dragCard = null;
      grid?.querySelectorAll('.product-card').forEach((card) => {
        card.setAttribute('draggable', 'true');
        card.addEventListener('dragstart', (e) => {
          if (e.target && e.target.closest('[contenteditable="true"]')) {
            e.preventDefault();
            return;
          }
          dragCard = card;
          card.classList.add('dragging');
          if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
        });
        card.addEventListener('dragend', () => {
          card.classList.remove('dragging');
          grid.querySelectorAll('.product-card').forEach((c) => c.classList.remove('drag-over'));
          dragCard = null;
        });
        card.addEventListener('dragover', (e) => {
          e.preventDefault();
          if (dragCard && dragCard !== card) card.classList.add('drag-over');
        });
        card.addEventListener('dragleave', () => {
          card.classList.remove('drag-over');
        });
        card.addEventListener('drop', (e) => {
          e.preventDefault();
          card.classList.remove('drag-over');
          if (!dragCard || dragCard === card) return;
          const all = Array.from(grid.querySelectorAll('.product-card'));
          const fromIdx = all.indexOf(dragCard);
          const toIdx = all.indexOf(card);
          if (fromIdx < toIdx) {
            grid.insertBefore(dragCard, card.nextSibling);
          } else {
            grid.insertBefore(dragCard, card);
          }
          const newOrder = Array.from(grid.querySelectorAll('.product-card')).map((c) => c.dataset.id);
          this.saveProductOrder(newOrder);
          this.showToast('Đã cập nhật vị trí sản phẩm!');
        });
      });

      // 4. OSCAL Studio Command Dock (Theme-synced, no logo overlap)
      if (!document.getElementById('visual-editor-bar')) {
        document.body.insertAdjacentHTML(
          'beforeend',
          `
          <div id="visual-editor-bar" class="visual-editor-bar">
            <strong><span class="ve-live-dot"></span>OSCAL Studio</strong>
            <span style="font-size:0.78rem;color:var(--text-muted);">Bấm chữ/nút để sửa • Bấm "Đổi ảnh" để thay hình • Kéo thả thẻ SP</span>
            <button type="button" id="ve-reset-btn" class="admin-action-btn danger">Khôi phục</button>
            <button type="button" id="ve-admin-btn" class="admin-action-btn">Về Quản trị</button>
            <button type="button" id="ve-exit-btn" class="studio-btn-edit" style="padding:6px 12px;font-size:0.78rem;">Đồng bộ lên Web Deploy</button>
          </div>
          `
        );

        document.getElementById('ve-reset-btn')?.addEventListener('click', () => {
          try {
            localStorage.removeItem(VISUAL_TEXT_STORAGE_KEY);
            localStorage.removeItem(VISUAL_IMAGE_STORAGE_KEY);
            localStorage.removeItem(PRODUCT_ORDER_STORAGE_KEY);
            localStorage.removeItem(SITE_OVERRIDES_STORAGE_KEY);
          } catch {}
          window.location.reload();
        });

        document.getElementById('ve-admin-btn')?.addEventListener('click', () => {
          try {
            sessionStorage.removeItem(VISUAL_EDIT_SESSION_KEY);
            sessionStorage.setItem('oscal_gear_admin_return_v1', '1');
          } catch {}
          window.location.href = `${this.assetPrefix}admin.html`;
        });

        document.getElementById('ve-exit-btn')?.addEventListener('click', async () => {
          const btn = document.getElementById('ve-exit-btn');
          if (btn) {
            btn.disabled = true;
            btn.textContent = 'Đang xuất bản...';
          }
          const result = await this.publishGlobalSiteConfig();
          try { sessionStorage.removeItem(VISUAL_EDIT_SESSION_KEY); } catch {}
          if (result.ok) {
            this.showToast('Đã lưu & xuất bản cho toàn bộ người dùng!');
            setTimeout(() => window.location.reload(), 900);
          } else {
            // Also download site-config.json so user can commit if GitHub token isn't set
            const blob = new Blob([JSON.stringify(this.collectFullSiteConfig(), null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'site-config.json';
            a.click();
            URL.revokeObjectURL(url);
            this.showToast('Đã lưu cục bộ & tải site-config.json (thêm GITHUB_TOKEN trên Vercel để tự động đồng bộ).');
            setTimeout(() => window.location.reload(), 1400);
          }
        });
      }
    }

    renderAdminModal() {
      if (!this.adminBody || !this.isAdmin()) return;

      const orders = this.loadOrders();
      const feedbacks = this.loadFeedbacks();
      const consults = this.loadConsults();
      const users = this.loadUsers();
      const coupons = this.getCoupons();
      const auditLogs = this.loadAuditLogs();
      const totalFeedbackCount = feedbacks.length + consults.length;
      const pendingFeedbackCount =
        feedbacks.filter((f) => !f.resolved).length + consults.filter((c) => !c.resolved).length;

      const isOwner = this.isOwnerAdmin();
      const role = this.currentUser?.role || 'user';
      const canOrders = isOwner || role === 'staff';
      const canFeedbacks = isOwner || role === 'support';
      const canCatalog = isOwner;
      const canUsers = isOwner;

      if (this.adminTab === 'orders' && !canOrders) this.adminTab = 'feedbacks';
      if (this.adminTab === 'feedbacks' && !canFeedbacks) this.adminTab = 'orders';
      if ((this.adminTab === 'catalog' || this.adminTab === 'coupons' || this.adminTab === 'users') && !isOwner) this.adminTab = 'overview';

      const completedRevenue = orders
        .filter((o) => {
          const st = String(o.status || '');
          return !st.includes('Hủy') && !st.includes('từ chối') && !st.includes('trả hàng');
        })
        .reduce((s, o) => s + (Number(o.total) || 0), 0);
      const approvedCount = orders.filter((o) => {
        const st = String(o.status || '');
        return st.includes('Đã duyệt') || st.includes('đóng gói') || st.includes('Đang giao');
      }).length;
      const doneCount = orders.filter((o) => String(o.status || '').includes('thành công')).length;
      const cancelCount = orders.filter((o) => {
        const st = String(o.status || '');
        return st.includes('Hủy') || st.includes('từ chối') || st.includes('trả hàng');
      }).length;
      const pendingOrderCount = Math.max(0, orders.length - approvedCount - doneCount - cancelCount);

      let tabContentHtml = '';

      if (this.adminTab === 'overview') {
        const validOrders = orders.filter((o) => {
          const st = String(o.status || '');
          return !st.includes('Hủy') && !st.includes('từ chối') && !st.includes('trả hàng');
        });
        const productSales = {};
        const productRev = {};
        validOrders.forEach((o) => {
          (o.items || []).forEach((it) => {
            const key = it.name;
            const qty = it.qty || 1;
            const pr = PRODUCTS[it.id]?.price || it.unitPrice || 0;
            productSales[key] = (productSales[key] || 0) + qty;
            productRev[key] = (productRev[key] || 0) + pr * qty;
          });
        });
        const topProducts = Object.entries(productSales)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5);
        const lowStockList = Object.values(PRODUCTS).filter((pr) => typeof pr.stock === 'number' && pr.stock <= 3);

        // Sales over time chart data
        const nowMs = Date.now();
        const periodMsMap = {
          today: 24 * 60 * 60 * 1000,
          '7d': 7 * 24 * 60 * 60 * 1000,
          '30d': 30 * 24 * 60 * 60 * 1000,
          all: Infinity,
        };
        const periodLimit = periodMsMap[this.adminOverviewPeriod || '7d'] || Infinity;
        const dateSalesMap = {};
        let periodTotalQty = 0;

        validOrders.forEach((o) => {
          let ts = Number(o.createdAtMs || 0);
          if (!ts && o.createdAt) {
            const m = String(o.createdAt).match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
            if (m) ts = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1])).getTime();
          }
          if (!ts) ts = nowMs;
          if (periodLimit !== Infinity && nowMs - ts > periodLimit) return;
          const d = new Date(ts);
          const dayLabel = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
          const qty = (o.items || []).reduce((s, it) => s + (it.qty || 1), 0);
          dateSalesMap[dayLabel] = (dateSalesMap[dayLabel] || 0) + qty;
          periodTotalQty += qty;
        });

        const dateEntries = Object.entries(dateSalesMap).sort((a, b) => {
          const [da, ma] = a[0].split('/').map(Number);
          const [db, mb] = b[0].split('/').map(Number);
          return (ma * 100 + da) - (mb * 100 + db);
        });
        const maxDateQty = Math.max(1, ...dateEntries.map((e) => e[1]));
        const totalOrdersSafe = Math.max(1, orders.length);
        const donePct = orders.length ? Math.round((doneCount / totalOrdersSafe) * 100) : 100;
        const bannedCount = users.filter((u) => u.banned).length;

        const topProdName = topProducts[0]?.[0] || Object.values(PRODUCTS)[0]?.name || 'Oscal Viper X Pro 8K';
        const topProdQty = topProducts[0]?.[1] || 0;
        const topProdObj = Object.values(PRODUCTS).find((p) => p.name === topProdName) || Object.values(PRODUCTS)[0];
        const topProdRevVal = productRev[topProdName] || 0;

        // Build smooth SVG wave points
        const pts = dateEntries.length >= 2
          ? dateEntries.map(([, q], idx) => {
              const x = Math.round((idx / (dateEntries.length - 1)) * 380) + 10;
              const y = 115 - Math.round((q / maxDateQty) * 85);
              return { x, y };
            })
          : dateEntries.length === 1
            ? [{ x: 20, y: 108 }, { x: 200, y: 32 }, { x: 380, y: 108 }]
            : [{ x: 20, y: 110 }, { x: 140, y: 95 }, { x: 260, y: 102 }, { x: 380, y: 108 }];
        const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
        const areaPath = `${linePath} L ${pts[pts.length - 1].x} 130 L ${pts[0].x} 130 Z`;
        const peakPt = pts.reduce((best, p) => (p.y < best.y ? p : best), pts[0]);
        const latestDay = dateEntries[dateEntries.length - 1]?.[0] || new Date().toLocaleDateString('vi-VN').slice(0, 5);

        tabContentHtml = `
          <div class="cmd-kpi-4grid">
            <div class="cmd-kpi-card" style="flex-direction:row;align-items:center;justify-content:space-between;" data-overview-jump="orders">
              <div>
                <div class="cmd-kpi-card-label">Doanh thu đơn hợp lệ</div>
                <div class="cmd-kpi-card-val">${formatVND(completedRevenue)}</div>
                <div class="cmd-kpi-card-sub" style="color:var(--status-green);font-weight:700;">${orders.length > 0 ? `+${orders.length} đơn đồng bộ` : 'Sẵn sàng nhận đơn'}</div>
              </div>
              <svg viewBox="0 0 90 36" style="width:82px;height:34px;flex-shrink:0;">
                <path d="M 2 30 Q 20 26, 36 18 T 64 14 T 88 5" fill="none" stroke="var(--pink)" stroke-width="2.4" stroke-linecap="round"/>
              </svg>
            </div>
            <div class="cmd-kpi-card" data-overview-jump="orders">
              <div class="cmd-kpi-card-label">Tổng đơn</div>
              <div class="cmd-kpi-card-val">${orders.length}</div>
              <div class="cmd-kpi-card-sub">${pendingOrderCount} đơn chờ duyệt</div>
            </div>
            <div class="cmd-kpi-card" data-overview-jump="feedbacks">
              <div class="cmd-kpi-card-label">Phản hồi</div>
              <div class="cmd-kpi-card-val">${totalFeedbackCount}</div>
              <div class="cmd-kpi-card-sub">${pendingFeedbackCount} chưa xử lý</div>
            </div>
            <div class="cmd-kpi-card" data-overview-jump="users">
              <div class="cmd-kpi-card-label">Tài khoản</div>
              <div class="cmd-kpi-card-val">${users.length}</div>
              <div class="cmd-kpi-card-sub">${bannedCount} bị Ban</div>
            </div>
          </div>

          <div class="cmd-main-3grid">
            <div class="cmd-panel">
              <div class="admin-subpanel-head" style="margin:0;">
                <div>
                  <h3 class="cmd-panel-title">Biểu đồ lượng sản phẩm bán ra theo thời gian (${periodTotalQty} sản phẩm)</h3>
                </div>
                <select id="admin-overview-period" class="admin-inline-select">
                  <option value="today" ${this.adminOverviewPeriod === 'today' ? 'selected' : ''}>Hôm nay (24 giờ)</option>
                  <option value="7d" ${this.adminOverviewPeriod === '7d' ? 'selected' : ''}>7 ngày qua</option>
                  <option value="30d" ${this.adminOverviewPeriod === '30d' ? 'selected' : ''}>30 ngày qua</option>
                  <option value="all" ${this.adminOverviewPeriod === 'all' ? 'selected' : ''}>Tất cả thời gian</option>
                </select>
              </div>
              <div class="cmd-wave-wrap">
                <div class="cmd-wave-tooltip">
                  ${topProdObj ? `<img src="${escapeHtml(topProdObj.image)}" alt="${escapeHtml(topProdName)}">` : ''}
                  <div>
                    <strong>Ngày ${escapeHtml(latestDay)}</strong>
                    <div style="color:var(--pink);font-size:0.74rem;font-weight:700;">${periodTotalQty} sản phẩm &bull; ${escapeHtml(topProdName)}</div>
                  </div>
                </div>
                <svg class="cmd-wave-svg" viewBox="0 0 400 135" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="cmdWaveGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stop-color="var(--pink)" stop-opacity="0.45"/>
                      <stop offset="100%" stop-color="var(--pink)" stop-opacity="0.02"/>
                    </linearGradient>
                  </defs>
                  <path d="${areaPath}" fill="url(#cmdWaveGrad)"/>
                  <path d="${linePath}" fill="none" stroke="var(--pink)" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
                  <circle cx="${peakPt.x}" cy="${peakPt.y}" r="5" fill="var(--pink-bright)" stroke="#fff" stroke-width="2"/>
                </svg>
                <div class="cmd-wave-dates">
                  <span>${escapeHtml(dateEntries[0]?.[0] || '18/12')}</span>
                  <span>${escapeHtml(latestDay)}</span>
                </div>
              </div>
            </div>

            <div class="cmd-panel">
              <h3 class="cmd-panel-title">Phân bổ trạng thái đơn hàng</h3>
              <div style="display:flex;justify-content:center;padding:8px 0;">
                <div class="cmd-donut-ring" style="background:${donePct === 0 || donePct === 100 ? 'var(--status-green)' : `conic-gradient(var(--status-green) 0% ${donePct}%, rgba(16, 185, 129, 0.28) ${donePct}% 100%)`};">
                  <div class="cmd-donut-inner" style="width:90px;height:90px;">
                    <strong style="font-size:1.25rem;">${donePct}%</strong>
                    <span>Hoàn thành (${doneCount} đơn)</span>
                  </div>
                </div>
              </div>
              <div class="cmd-status-legend">
                <div class="cmd-legend-row"><span class="cmd-legend-left"><span class="cmd-legend-dot" style="background:var(--text-muted);"></span>Chờ xác nhận</span><strong>${pendingOrderCount}</strong></div>
                <div class="cmd-legend-row"><span class="cmd-legend-left"><span class="cmd-legend-dot" style="background:var(--pink);"></span>Đang xử lý</span><strong>${approvedCount}</strong></div>
                <div class="cmd-legend-row"><span class="cmd-legend-left"><span class="cmd-legend-dot" style="background:var(--status-green);"></span>Hoàn thành</span><strong style="color:var(--status-green);">${doneCount}</strong></div>
                <div class="cmd-legend-row"><span class="cmd-legend-left"><span class="cmd-legend-dot" style="background:var(--status-danger);"></span>Đã hủy / Trả</span><strong style="color:var(--status-danger);">${cancelCount}</strong></div>
              </div>
            </div>

            <div class="cmd-panel">
              <h3 class="cmd-panel-title">Top sản phẩm được đặt nhiều</h3>
              <div style="display:flex;flex-direction:column;gap:10px;flex:1;justify-content:space-between;">
                ${topProdObj ? `<div style="background:#fff;border-radius:10px;padding:10px;display:flex;justify-content:center;align-items:center;height:120px;"><img src="${escapeHtml(topProdObj.image)}" alt="${escapeHtml(topProdName)}" style="max-height:100px;object-fit:contain;"></div>` : ''}
                <div>
                  <strong style="display:block;font-size:0.95rem;color:var(--text-main);">${escapeHtml(topProdName)}</strong>
                  <div style="font-size:0.78rem;color:var(--text-muted);margin:2px 0;">Đã đặt: <strong style="color:var(--text-main);">x${topProdQty}</strong></div>
                  <div style="font-size:0.92rem;font-weight:800;color:var(--pink);">${formatVND(topProdRevVal)}</div>
                  <span class="admin-badge" style="margin-top:6px;">&#128293; Bán chạy nhất</span>
                </div>
                ${canCatalog ? `<button type="button" class="admin-action-btn" data-overview-jump="catalog" style="width:100%;text-align:center;">Xem chi tiết sản phẩm &rarr;</button>` : ''}
              </div>
            </div>
          </div>

          <div class="cmd-alerts-strip">
            <div class="cmd-alert-box">
              <div class="cmd-alert-head">
                <span>Cảnh báo sắp hết hàng (${lowStockList.length})</span>
                <span class="admin-badge ${lowStockList.length ? 'danger' : 'success'}">${lowStockList.length ? `${lowStockList.length} SP thấp` : 'TỒN KHO AN TOÀN (> 3)'}</span>
              </div>
              <div class="cmd-alert-foot">
                <span>${lowStockList.length ? escapeHtml(lowStockList.slice(0, 2).map((p) => p.name).join(', ')) : 'Tất cả sản phẩm đang ổn định.'}</span>
                ${canCatalog ? `<button type="button" class="admin-action-btn" data-overview-jump="catalog">Kiểm tra &rarr;</button>` : ''}
              </div>
            </div>

            <div class="cmd-alert-box">
              <div class="cmd-alert-head">
                <span>Cảnh báo đơn đợi xác nhận (${pendingOrderCount})</span>
                <span class="admin-badge ${pendingOrderCount ? '' : 'success'}">${pendingOrderCount ? `${pendingOrderCount} đơn mới` : 'Đã xử lý hết'}</span>
              </div>
              <div class="cmd-alert-foot">
                <span>${pendingOrderCount ? 'Cần xác nhận để chuyển sang Chờ lấy hàng.' : 'Không có đơn chờ xác nhận.'}</span>
                ${canOrders ? `<button type="button" class="admin-action-btn" data-overview-jump="orders">Xử lý đơn &rarr;</button>` : ''}
              </div>
            </div>

            <div class="cmd-alert-box">
              <div class="cmd-alert-head">
                <span>Cảnh báo phản hồi (${pendingFeedbackCount})</span>
                <span class="admin-badge ${pendingFeedbackCount ? 'danger' : 'success'}">${pendingFeedbackCount ? `${pendingFeedbackCount} chưa trả lời` : 'Phản hồi 100%'}</span>
              </div>
              <div class="cmd-alert-foot">
                <span>${pendingFeedbackCount ? 'Khách hàng đang đợi feedback lại.' : 'Tất cả phản hồi đã được xử lý.'}</span>
                ${canFeedbacks ? `<button type="button" class="admin-action-btn" data-overview-jump="feedbacks">Trả lời ngay &rarr;</button>` : ''}
              </div>
            </div>
          </div>
        `;
      } else if (this.adminTab === 'catalog' && canCatalog) {
        const orderedAll = this.getOrderedProducts();
        const prodList = orderedAll.filter((pr) => {
          const q = (this.adminProductQuery || '').trim().toLowerCase();
          return !q || pr.name.toLowerCase().includes(q) || pr.sku.toLowerCase().includes(q);
        });
        const lowCount = orderedAll.filter((p) => (p.stock ?? 15) <= 3).length;
        const hiddenCount = orderedAll.filter((p) => p.hidden).length;

        tabContentHtml = `
          <div class="cmd-kpi-row">
            <div class="cmd-kpi-chip"><div class="cmd-orbit-ring">${orderedAll.length}</div><div><strong>Tổng sản phẩm</strong><span>${hiddenCount} đang ẩn</span></div></div>
            <div class="cmd-kpi-chip"><div class="cmd-orbit-ring">${lowCount}</div><div><strong>Sắp hết / Hết</strong><span>Tồn kho &le; 3</span></div></div>
            <div class="cmd-kpi-chip"><div class="cmd-orbit-ring">${orderedAll.length - hiddenCount}</div><div><strong>Đang hiển thị</strong><span>Sẵn sàng bán</span></div></div>
          </div>

          <div class="cmd-panel">
            <div class="admin-subpanel-head" style="margin:0;">
              <div>
                <h3 class="cmd-panel-title">Quản lí sản phẩm (${prodList.length})</h3>
                <div class="cmd-panel-sub">CATALOG_MATRIX // DRAG_DROP_SYNC</div>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button type="button" id="admin-open-add-product-btn" class="admin-action-btn approve">+ Thêm sản phẩm</button>
                <button type="button" id="admin-open-add-article-btn" class="admin-action-btn approve">+ Thêm bài báo cáo</button>
              </div>
            </div>
            <div class="admin-toolbar">
              <input id="admin-product-search" class="admin-inline-input" type="search" value="${escapeHtml(this.adminProductQuery)}" placeholder="Tìm tên hoặc SKU sản phẩm..." style="flex:1;min-width:200px;">
              <button type="button" id="admin-reset-order-btn" class="admin-action-btn">Khôi phục vị trí mặc định</button>
            </div>
            <div id="admin-prod-drag-list" class="cmd-prod-grid">
              ${prodList
                .map(
                  (pr, idx) => `
                  <div class="cmd-showcase-card admin-prod-card" draggable="true" data-prod-drag-id="${escapeHtml(pr.id)}">
                    <div class="cmd-showcase-visual">
                      <div class="cmd-showcase-hero">
                        <img src="${escapeHtml(pr.image)}" alt="${escapeHtml(pr.name)}">
                        <button type="button" class="admin-action-btn" data-prod-view-article="${escapeHtml(pr.id)}" style="text-align:center;">Xem bài viết${this.getProductArticlesList(pr.id).length > 1 ? ` (${this.getProductArticlesList(pr.id).length})` : ''}</button>
                      </div>
                      <div class="cmd-showcase-tiles">
                        <div class="cmd-tile"><span>Vị trí</span><strong>#${idx + 1} (Kéo thả)</strong></div>
                        <div class="cmd-tile"><span>Trạng thái</span><strong style="color:${pr.hidden || pr.stock <= 0 ? 'var(--status-danger)' : 'var(--status-green)'};">${pr.hidden ? 'Đang ẩn' : pr.stock <= 0 ? 'Hết hàng' : 'Đang bán'}</strong></div>
                        <div class="cmd-tile"><span>Giá hiện tại</span><strong style="color:var(--pink);">${formatVND(pr.price)}</strong></div>
                        <div class="cmd-tile"><span>Tồn kho</span><strong>${pr.stock ?? 15} sản phẩm</strong></div>
                        <div class="cmd-tile" style="grid-column:span 2;"><span>Màu mặc định &bull; SKU</span><strong>${escapeHtml(pr.defaultColor || 'Đen')} &bull; ${escapeHtml(pr.sku)}</strong></div>
                      </div>
                    </div>

                    <div>
                      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                        <span class="cmd-showcase-eyebrow">${escapeHtml(this.getCategoryLabel(pr.category))} &bull; ${escapeHtml(pr.sku)}</span>
                        <span class="admin-drag-handle" title="Kéo thả để đổi vị trí">⋮⋮</span>
                      </div>
                      <h4 class="cmd-showcase-title">#${idx + 1} &bull; ${escapeHtml(pr.name)}</h4>
                      <div style="font-size:0.8rem;color:var(--text-muted);line-height:1.45;">
                        ${escapeHtml(pr.description || pr.keywords || 'Thiết bị gaming chính hãng OSCAL GEAR chuẩn thi đấu.')}
                      </div>
                    </div>

                    <div class="admin-toolbar" style="margin:0;">
                      <label style="font-size:0.76rem;">Giá (₫): <input type="number" min="1000" step="10000" class="admin-inline-input" data-prod-price="${escapeHtml(pr.id)}" value="${pr.price}" style="width:110px;"></label>
                      <label style="font-size:0.76rem;">Tồn: <input type="number" min="0" class="admin-inline-input" data-prod-stock="${escapeHtml(pr.id)}" value="${pr.stock ?? 15}" style="width:64px;"></label>
                      <button type="button" class="admin-action-btn approve" data-prod-save="${escapeHtml(pr.id)}">Lưu</button>
                      <button type="button" class="admin-action-btn" data-prod-article="${escapeHtml(pr.id)}">Sửa bài viết</button>
                      <button type="button" class="admin-action-btn ${pr.hidden ? 'approve' : 'danger'}" data-prod-toggle-hide="${escapeHtml(pr.id)}">${pr.hidden ? 'Hiện SP' : 'Ẩn SP'}</button>
                      <button type="button" class="admin-action-btn" data-prod-move="up" data-prod-id="${escapeHtml(pr.id)}" title="Đưa lên">&uarr;</button>
                      <button type="button" class="admin-action-btn" data-prod-move="down" data-prod-id="${escapeHtml(pr.id)}" title="Đưa xuống">&darr;</button>
                    </div>
                    <div class="admin-toolbar" style="margin:0;">
                      <input type="text" class="admin-inline-input" data-prod-image="${escapeHtml(pr.id)}" value="${escapeHtml(pr.image)}" placeholder="URL hoặc DataURL ảnh..." style="flex:1;min-width:150px;">
                      <label class="admin-action-btn" style="cursor:pointer;">Chọn ảnh<input type="file" accept="image/*" data-prod-image-file="${escapeHtml(pr.id)}" hidden></label>
                      <button type="button" class="admin-action-btn" data-prod-image-reset="${escapeHtml(pr.id)}">Ảnh gốc</button>
                    </div>
                  </div>`
                )
                .join('')}
            </div>
          </div>
        `;
      } else if (this.adminTab === 'coupons' && canCatalog) {
        const activeCouponCount = Object.values(coupons).filter((c) => c.active !== false).length;
        const newDropIds = this.getNewDropIds();
        const availableForNewDrop = Object.values(PRODUCTS).filter((p) => p && !p.hidden && !newDropIds.includes(p.id));
        tabContentHtml = `
          <div class="cmd-kpi-row">
            <div class="cmd-kpi-chip"><div class="cmd-orbit-ring">${Object.keys(coupons).length}</div><div><strong>Tổng mã giảm</strong><span>Khuyến mãi hệ thống</span></div></div>
            <div class="cmd-kpi-chip"><div class="cmd-orbit-ring">${activeCouponCount}</div><div><strong>Đang kích hoạt</strong><span>2 mã đầu hiện trang chủ</span></div></div>
            <div class="cmd-kpi-chip"><div class="cmd-orbit-ring">${newDropIds.length}</div><div><strong>Sản phẩm New Drop</strong><span>Mục nổi bật bên phải</span></div></div>
          </div>

          <div class="cmd-panel">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
              <div>
                <h3 class="cmd-panel-title">Quản lý Mã giảm giá (Coupons)</h3>
                <div class="cmd-panel-sub">COUPON_ENGINE // Trang chủ hiển thị 2 mã chính, mã thứ 3+ xem trong bảng mở rộng</div>
              </div>
              <button type="button" id="admin-open-coupon-modal-btn" class="admin-action-btn approve">+ Thêm mã giảm giá mới</button>
            </div>
            <div class="admin-list">
              ${Object.entries(coupons)
                .map(
                  ([code, c]) => `
                  <div class="admin-audit-item">
                    <div><strong>${escapeHtml(code)}</strong> — ${escapeHtml(c.label)} <span style="color:var(--text-muted);font-size:0.82rem;">• Áp dụng: <strong>${escapeHtml(this.getCouponAppliesLabel(c))}</strong></span> <span class="admin-badge ${c.active === false ? 'danger' : 'success'}">${c.active === false ? 'Đang tắt' : 'Đang bật'}</span></div>
                    <div class="admin-actions-row" style="margin:0;">
                      <button type="button" class="admin-action-btn" data-coupon-toggle="${escapeHtml(code)}">${c.active === false ? 'Bật mã' : 'Tắt mã'}</button>
                      <button type="button" class="admin-action-btn danger" data-coupon-delete="${escapeHtml(code)}">Xóa</button>
                    </div>
                  </div>`
                )
                .join('')}
            </div>
          </div>

          <div class="cmd-panel" style="margin-top:16px;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
              <div>
                <h3 class="cmd-panel-title">Quản lý sản phẩm mục New Drop • Hồng Pastel</h3>
                <div class="cmd-panel-sub">NEW_DROP_SHOWCASE // Thêm hoặc bớt sản phẩm hiển thị ở cột phải trang chủ (bấm "Đồng bộ lên Web Deploy" để đẩy lên mạng)</div>
              </div>
              <button type="button" id="admin-open-newdrop-modal-btn" class="admin-action-btn approve" ${availableForNewDrop.length ? '' : 'disabled'}>+ Thêm sản phẩm New Drop</button>
            </div>
            <div class="admin-list">
              ${
                newDropIds.length === 0
                  ? '<p style="font-size:0.86rem;color:var(--text-muted);">Chưa có sản phẩm nào trong New Drop.</p>'
                  : newDropIds
                      .map((id) => {
                        const p = PRODUCTS[id];
                        if (!p) return '';
                        const imgSrc = `${this.assetPrefix}${p.image || ''}`.replace(/^(\.\.\/)+data:/, 'data:');
                        return `
                          <div class="admin-audit-item">
                            <div style="display:flex;align-items:center;gap:10px;">
                              <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(p.name)}" style="width:36px;height:36px;object-fit:contain;border-radius:6px;background:#fff7fa;border:1px solid #efdae4;padding:2px;">
                              <div><strong>${escapeHtml(p.name)}</strong> <span style="color:var(--pink);font-weight:700;">${formatVND(p.price || 0)}</span></div>
                            </div>
                            <button type="button" class="admin-action-btn danger" data-newdrop-remove="${escapeHtml(id)}">Bỏ khỏi New Drop</button>
                          </div>
                        `;
                      })
                      .join('')
              }
            </div>
          </div>
        `;
      } else if (this.adminTab === 'orders' && canOrders) {
        const orderStatuses = [
          'Chờ xác nhận',
          'Chờ lấy hàng',
          'Chờ giao hàng',
          'Đang giao',
          'Giao thành công',
          'Đã hủy',
          'Trả hàng',
        ];
        const filteredOrders = orders
          .map((o, idx) => ({ o, idx }))
          .filter(({ o }) => {
            const b = this.getOrderStatusBucket(o.status);
            if (this.adminOrderFilter === 'pending' && b !== 'confirm') return false;
            if (this.adminOrderFilter === 'approved' && !['pickup', 'wait_ship', 'shipping'].includes(b)) return false;
            if (this.adminOrderFilter === 'done' && b !== 'rate') return false;
            if (this.adminOrderFilter === 'cancelled' && !['cancelled', 'return'].includes(b)) return false;
            const q = (this.adminOrderQuery || '').trim().toLowerCase();
            if (q) {
              const itemsStr = (o.items || []).map((i) => i.name).join(' ');
              const hay = `${o.orderCode} ${o.name} ${o.phone} ${itemsStr}`.toLowerCase();
              if (!hay.includes(q)) return false;
            }
            return true;
          });

        tabContentHtml = `
          <div class="cmd-kpi-row">
            <div class="cmd-kpi-chip"><div class="cmd-orbit-ring">${pendingOrderCount}</div><div><strong>Chờ xác nhận</strong><span>Đơn mới đặt</span></div></div>
            <div class="cmd-kpi-chip"><div class="cmd-orbit-ring">${approvedCount}</div><div><strong>Đang xử lý</strong><span>Lấy hàng / Giao</span></div></div>
            <div class="cmd-kpi-chip"><div class="cmd-orbit-ring">${doneCount}</div><div><strong>Hoàn thành</strong><span>Giao thành công</span></div></div>
            <div class="cmd-kpi-chip"><div class="cmd-orbit-ring">${cancelCount}</div><div><strong>Hủy / Trả hàng</strong><span>Đơn hoàn trả</span></div></div>
          </div>
          <div class="cmd-panel">
            <div class="admin-subpanel-head" style="margin:0;">
              <div>
                <h3 class="cmd-panel-title">Điều phối Đơn hàng Shopee (${filteredOrders.length})</h3>
                <div class="cmd-panel-sub">ORDER_DISPATCH // LIVE_SYNC</div>
              </div>
            </div>
            <div class="admin-toolbar">
              <input id="admin-order-search" class="admin-inline-input" type="search" value="${escapeHtml(this.adminOrderQuery)}" placeholder="Tìm mã đơn, tên khách, SĐT hoặc tên sản phẩm..." style="flex:1;min-width:180px;">
              <select id="admin-order-filter" class="admin-inline-select">
                <option value="all" ${this.adminOrderFilter === 'all' ? 'selected' : ''}>Tất cả trạng thái</option>
                <option value="pending" ${this.adminOrderFilter === 'pending' ? 'selected' : ''}>Chờ xác nhận</option>
                <option value="approved" ${this.adminOrderFilter === 'approved' ? 'selected' : ''}>Chờ lấy hàng / Chờ giao / Đang giao</option>
                <option value="done" ${this.adminOrderFilter === 'done' ? 'selected' : ''}>Giao thành công (Đánh giá)</option>
                <option value="cancelled" ${this.adminOrderFilter === 'cancelled' ? 'selected' : ''}>Đã hủy / Trả hàng</option>
              </select>
            </div>
        `;

        if (filteredOrders.length === 0) {
          tabContentHtml += '<p style="color:var(--text-muted);font-size:0.9rem;">Không có đơn hàng nào khớp bộ lọc.</p></div>';
        } else {
          tabContentHtml += `
            <div class="cmd-orders-grid">
              ${filteredOrders
                .map(({ o, idx }) => {
                  const st = String(o.status || 'Chờ xác nhận');
                  const b = this.getOrderStatusBucket(st);
                  const badgeClass = (b === 'cancelled' || b === 'return') ? 'danger' : ['pickup', 'wait_ship', 'shipping', 'rate'].includes(b) ? 'success' : '';
                  const productNames = (o.items || []).map((i) => `${escapeHtml(i.name)} (x${i.qty})`).join(', ');
                  return `
                    <div class="admin-card">
                      <div class="admin-card-head">
                        <strong>#${escapeHtml(o.orderCode)} — ${escapeHtml(o.name)} (${escapeHtml(o.phone)})</strong>
                        <span class="admin-badge ${badgeClass}">${escapeHtml(st)}</span>
                      </div>
                      <div style="font-size:0.86rem;color:var(--text-main);font-weight:600;">
                        Sản phẩm: ${productNames || 'Chưa rõ'} • Tổng: <strong style="color:var(--pink);">${formatVND(o.total || 0)}</strong>
                      </div>
                      <div style="font-size:0.82rem;color:var(--text-body);">
                        Địa chỉ: ${escapeHtml(o.address)} • Thanh toán: <strong>${escapeHtml(String(o.payment || '').toUpperCase())}</strong>
                        ${o.paid ? '<span class="admin-badge success" style="margin-left:6px;">Đã nhận tiền</span>' : ''}
                      </div>
                      <div class="admin-toolbar" style="margin:2px 0;">
                        <label style="font-size:0.78rem;color:var(--text-muted);">Trạng thái Shopee:
                          <select class="admin-inline-select" data-order-status-select="${idx}">
                            ${orderStatuses.map((s) => `<option value="${escapeHtml(s)}" ${st === s ? 'selected' : ''}>${escapeHtml(s)}</option>`).join('')}
                          </select>
                        </label>
                        <input type="text" class="admin-inline-input" data-order-note-input="${idx}" value="${escapeHtml(o.adminNote || '')}" placeholder="Ghi chú nội bộ Admin..." style="flex:1;min-width:150px;">
                        <button type="button" class="admin-action-btn" data-admin-order-action="saveNote" data-order-index="${idx}">Lưu ghi chú</button>
                      </div>
                      <div style="font-size:0.78rem;color:var(--text-muted);">Thời gian: ${escapeHtml(o.createdAt)}</div>
                      ${
                        o.cancelRequested
                          ? `<div style="font-size:0.78rem;color:var(--status-danger);font-weight:700;">⚠ Khách hàng đã yêu cầu hủy đơn (${escapeHtml(o.cancelRequestedAt || '')})</div>`
                          : ''
                      }
                      ${
                        o.returnRequested
                          ? `<div style="font-size:0.78rem;color:var(--status-danger);font-weight:700;">⚠ Khách hàng đã yêu cầu trả hàng (${escapeHtml(o.returnRequestedAt || '')})</div>`
                          : ''
                      }
                      <div class="admin-actions-row">
                        <button type="button" class="admin-action-btn approve" data-admin-order-action="approve" data-order-index="${idx}" ${b === 'confirm' ? '' : 'disabled'}>Xác nhận đơn (&rarr; Chờ lấy hàng)</button>
                        <button type="button" class="admin-action-btn" data-admin-order-action="pack" data-order-index="${idx}" ${b === 'pickup' ? '' : 'disabled'}>Chờ giao hàng</button>
                        <button type="button" class="admin-action-btn approve" data-admin-order-action="ship" data-order-index="${idx}" ${(b === 'pickup' || b === 'wait_ship') ? '' : 'disabled'}>Đã lấy hàng (&rarr; Đang giao)</button>
                        <button type="button" class="admin-action-btn" data-admin-order-action="togglePaid" data-order-index="${idx}" ${(b !== 'cancelled' && b !== 'return') ? '' : 'disabled'}>${o.paid ? 'Đã nhận tiền ✓' : 'Đã nhận tiền'}</button>
                        <button type="button" class="admin-action-btn approve" data-admin-order-action="complete" data-order-index="${idx}" ${(b === 'shipping' && o.paid) ? '' : 'disabled'}>Giao thành công</button>
                        <button type="button" class="admin-action-btn" data-admin-order-action="print" data-order-index="${idx}">In phiếu giao</button>
                        <button type="button" class="admin-action-btn danger" data-admin-order-action="reject" data-order-index="${idx}" ${(o.cancelRequested && b !== 'cancelled' && b !== 'rate' && b !== 'return') ? '' : 'disabled'}>Hủy đơn</button>
                        <button type="button" class="admin-action-btn danger" data-admin-order-action="return" data-order-index="${idx}" ${(o.returnRequested && b !== 'return') ? '' : 'disabled'}>Trả hàng</button>
                        ${isOwner ? `<button type="button" class="admin-action-btn danger" data-admin-order-action="delete" data-order-index="${idx}">Xóa</button>` : ''}
                      </div>
                    </div>
                  `;
                })
                .join('')}
            </div>
          </div>
          `;
        }
      } else if (this.adminTab === 'feedbacks' && canFeedbacks) {
        const filterItem = (it) => {
          if (this.adminFeedbackFilter === 'pending') return !it.resolved;
          if (this.adminFeedbackFilter === 'resolved') return Boolean(it.resolved);
          return true;
        };
        const getAccCode = (uname) => {
          if (!uname) return 'KHÁCH';
          const uIdx = users.findIndex((u) => u.username === uname);
          return uIdx >= 0 ? `TK${String(uIdx + 1).padStart(3, '0')}` : 'KHÁCH';
        };
        const cskhRows = [
          ...feedbacks.map((fb, idx) => ({
            kind: 'fb',
            idx,
            code: fb.code,
            accCode: getAccCode(fb.accountUsername),
            accName: fb.accountUsername || fb.customerName || 'Khách vãng lai',
            createdAt: fb.createdAt || '',
            contact: fb.contact || fb.customerName || '—',
            resolved: Boolean(fb.resolved),
            priority: fb.priority || 'Thường',
            topic: `${fb.rating || 5}★ • ${fb.topic || 'Đánh giá'}`,
            message: fb.message || '',
            adminReply: fb.adminReply || '',
          })),
          ...consults.map((c, idx) => ({
            kind: 'consult',
            idx,
            code: c.code,
            accCode: getAccCode(c.accountUsername),
            accName: c.accountUsername || c.name || 'Khách vãng lai',
            createdAt: c.createdAtText || '',
            contact: c.contact || '—',
            resolved: Boolean(c.resolved),
            priority: c.priority || 'Thường',
            topic: `Tư vấn • ${c.topic || ''}`,
            message: c.message || '',
            adminReply: c.adminReply || '',
          })),
        ].filter(filterItem);

        tabContentHtml = `
          <div class="cmd-kpi-row">
            <div class="cmd-kpi-chip"><div class="cmd-orbit-ring">${totalFeedbackCount}</div><div><strong>Tổng phản hồi</strong><span>Đánh giá &amp; Tư vấn</span></div></div>
            <div class="cmd-kpi-chip"><div class="cmd-orbit-ring">${pendingFeedbackCount}</div><div><strong>Chờ trả lời</strong><span>Cần feedback ngay</span></div></div>
            <div class="cmd-kpi-chip"><div class="cmd-orbit-ring">${Math.max(0, totalFeedbackCount - pendingFeedbackCount)}</div><div><strong>Đã xử lý</strong><span>Hoàn tất CSKH</span></div></div>
          </div>
          <div class="cmd-panel">
            <div class="admin-subpanel-head" style="margin:0;">
              <div>
                <h3 class="cmd-panel-title">Trung tâm Chăm sóc khách hàng (${cskhRows.length})</h3>
                <div class="cmd-panel-sub">CSKH_TELEMETRY // DIRECT_REPLY</div>
              </div>
              <select id="admin-feedback-filter" class="admin-inline-select">
                <option value="all" ${this.adminFeedbackFilter === 'all' ? 'selected' : ''}>Tất cả phản hồi (${totalFeedbackCount})</option>
                <option value="pending" ${this.adminFeedbackFilter === 'pending' ? 'selected' : ''}>Chưa xử lý (${pendingFeedbackCount})</option>
                <option value="resolved" ${this.adminFeedbackFilter === 'resolved' ? 'selected' : ''}>Đã xử lý</option>
              </select>
            </div>
          ${
            cskhRows.length === 0
              ? '<p style="color:var(--text-muted);font-size:0.9rem;">Không có phản hồi nào trong mục này.</p>'
              : `
              <div class="admin-table-wrap">
                <table class="admin-data-table">
                  <thead>
                    <tr>
                      <th>Mã tài khoản</th>
                      <th>Tên tài khoản</th>
                      <th>Ngày tạo</th>
                      <th>Email / Liên hệ</th>
                      <th>Trạng thái</th>
                      <th>Trả lời khách hàng</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${cskhRows
                      .map(
                        (r, rowI) => `
                        <tr>
                          <td><strong style="color:var(--pink);">${escapeHtml(r.accCode)}</strong><div style="font-size:0.72rem;color:var(--text-muted);">#${escapeHtml(r.code)}</div></td>
                          <td><strong>${escapeHtml(r.accName)}</strong><div style="font-size:0.74rem;color:var(--text-muted);">${escapeHtml(r.topic)}</div></td>
                          <td style="font-size:0.78rem;">${escapeHtml(r.createdAt)}</td>
                          <td style="font-size:0.8rem;">${escapeHtml(r.contact)}</td>
                          <td>
                            <span class="admin-badge ${r.resolved ? 'success' : 'danger'}">${r.resolved ? 'Đã trả lời' : 'Chờ feedback'}</span>
                          </td>
                          <td>
                            <div style="font-size:0.8rem;color:var(--text-body);margin-bottom:6px;max-width:260px;">${escapeHtml(r.message)}</div>
                            ${r.adminReply ? `<div style="font-size:0.78rem;color:var(--status-green);margin-bottom:6px;"><strong>Đã feedback:</strong> ${escapeHtml(r.adminReply)}</div>` : ''}
                            <div class="admin-actions-row" style="margin:0;">
                              ${
                                r.adminReply
                                  ? '<button type="button" class="admin-action-btn approve" disabled>Đã feedback ✓</button>'
                                  : `<button type="button" class="admin-action-btn" data-admin-toggle-reply="cskh-reply-${rowI}">Trả lời khách hàng</button>`
                              }
                              ${
                                r.kind === 'fb'
                                  ? `<button type="button" class="admin-action-btn approve" data-admin-fb-action="resolve" data-fb-index="${r.idx}">${r.resolved ? 'Đã xử lý' : 'Hoàn tất'}</button>
                                     <button type="button" class="admin-action-btn danger" data-admin-fb-action="delete" data-fb-index="${r.idx}">Xóa</button>`
                                  : `<button type="button" class="admin-action-btn approve" data-admin-consult-action="resolve" data-consult-index="${r.idx}">${r.resolved ? 'Đã xử lý' : 'Hoàn tất'}</button>
                                     <button type="button" class="admin-action-btn danger" data-admin-consult-action="delete" data-consult-index="${r.idx}">Xóa</button>`
                              }
                            </div>
                            ${
                              r.adminReply
                                ? ''
                                : `<form id="cskh-reply-${rowI}" class="admin-reply-form" data-reply-kind="${r.kind}" data-reply-index="${r.idx}" hidden style="margin-top:8px;display:grid;gap:6px;min-width:190px;max-width:100%;">
                                    <textarea rows="2" required placeholder="Nhập nội dung trả lời khách hàng (chỉ được gửi 1 lần)..." class="admin-inline-input" style="width:100%;min-width:180px;"></textarea>
                                    <div><button type="submit" class="admin-action-btn approve">Gửi trả lời</button></div>
                                  </form>`
                            }
                          </td>
                        </tr>`
                      )
                      .join('')}
                  </tbody>
                </table>
              </div>`
          }
          </div>
        `;
      } else if (this.adminTab === 'users' && canUsers) {
        const indexedUsers = users.map((u, idx) => ({
          ...u,
          _stt: idx + 1,
          _code: `TK${String(idx + 1).padStart(3, '0')}`,
        }));
        const qUser = (this.adminUserQuery || '').trim().toLowerCase();
        let filteredUsers = indexedUsers.filter(
          (u) =>
            !qUser ||
            u.username.toLowerCase().includes(qUser) ||
            (u.contact || '').toLowerCase().includes(qUser) ||
            u._code.toLowerCase().includes(qUser)
        );
        if (this.adminUserSort === 'desc') {
          filteredUsers = filteredUsers.slice().reverse();
        }
        const pageSize = this.adminUserPageSize || 10;
        const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
        if (this.adminUserPage > totalPages) this.adminUserPage = totalPages;
        if (this.adminUserPage < 1) this.adminUserPage = 1;
        const startIdx = (this.adminUserPage - 1) * pageSize;
        const pageUsers = filteredUsers.slice(startIdx, startIdx + pageSize);

        tabContentHtml = `
          <div class="cmd-kpi-row">
            <div class="cmd-kpi-chip"><div class="cmd-orbit-ring">${users.length}</div><div><strong>Tổng tài khoản</strong><span>Đã đăng ký</span></div></div>
            <div class="cmd-kpi-chip"><div class="cmd-orbit-ring">${users.filter((u) => u.role === 'staff' || u.role === 'support').length}</div><div><strong>Nhân viên</strong><span>Duyệt đơn &amp; CSKH</span></div></div>
            <div class="cmd-kpi-chip"><div class="cmd-orbit-ring">${users.filter((u) => u.banned).length}</div><div><strong>Tài khoản bị Ban</strong><span>Đang khóa</span></div></div>
          </div>
          <div class="cmd-panel">
            <div class="admin-subpanel-head" style="margin:0;">
              <div>
                <h3 class="cmd-panel-title">Danh sách tài khoản &amp; Phân quyền</h3>
                <div class="cmd-panel-sub">ACCESS_CONTROL // ROLE_MATRIX</div>
              </div>
              <button type="button" id="admin-open-create-user-btn" class="studio-btn-edit" style="padding:7px 14px;font-size:0.8rem;">+ Thêm tài khoản</button>
            </div>
            <div class="admin-table-controls">
              <select id="admin-user-sort" class="admin-inline-select">
                <option value="asc" ${this.adminUserSort === 'asc' ? 'selected' : ''}>Tăng dần (1, 2, 3...)</option>
                <option value="desc" ${this.adminUserSort === 'desc' ? 'selected' : ''}>Giảm dần (Mới nhất)</option>
              </select>
              <input id="admin-user-search" type="search" class="admin-inline-input" value="${escapeHtml(this.adminUserQuery)}" placeholder="Tìm kiếm theo tên tài khoản..." style="min-width:240px;">
            </div>
            <div class="admin-table-scroll">
              <table class="admin-data-table">
                <thead>
                  <tr>
                    <th>STT</th>
                    <th>Mã tài khoản</th>
                    <th>Tên tài khoản</th>
                    <th>Ngày tạo</th>
                    <th>Email / Liên hệ</th>
                    <th>Trạng thái</th>
                    <th>Chức năng</th>
                  </tr>
                </thead>
                <tbody>
                  ${
                    pageUsers.length === 0
                      ? '<tr><td colspan="7" style="text-align:center;color:var(--text-muted);padding:18px;">Không tìm thấy tài khoản nào phù hợp.</td></tr>'
                      : pageUsers
                          .map((u) => {
                            const isOwnerAcc = u.username === ADMIN_USERNAME;
                            return `
                              <tr>
                                <td><strong>${u._stt}</strong></td>
                                <td><span style="font-weight:700;color:var(--pink);">${u._code}</span></td>
                                <td>
                                  <button type="button" data-admin-open-user="${escapeHtml(u.username)}" style="font-weight:800;color:var(--text-main);cursor:pointer;text-align:left;">
                                    ${isOwnerAcc ? '👑 ' : '👤 '}${escapeHtml(u.username)}
                                  </button>
                                </td>
                                <td>${escapeHtml(u.createdAt || 'Chưa rõ')}</td>
                                <td>${escapeHtml(u.contact || 'Chưa cập nhật')}</td>
                                <td>
                                  ${
                                    u.banned
                                      ? '<span class="admin-badge danger">Đã bị Ban</span>'
                                      : this.isUserOnline(u.username)
                                        ? '<span class="admin-badge success">Đang hoạt động</span>'
                                        : '<span class="admin-badge" style="opacity:0.7;">Ngoại tuyến</span>'
                                  }
                                </td>
                                <td>
                                  <div class="admin-actions-row" style="margin:0;flex-wrap:nowrap;">
                                    <button type="button" class="admin-action-btn" data-admin-user-pw="${escapeHtml(u.username)}">Đổi MK</button>
                                    ${
                                      isOwnerAcc
                                        ? '<span style="font-size:0.75rem;color:var(--pink);font-weight:700;align-self:center;">Chính chủ</span>'
                                        : `
                                          <select class="admin-inline-select" data-admin-user-role="${escapeHtml(u.username)}" style="padding:4px 8px;font-size:0.78rem;">
                                            <option value="user" ${(u.role || 'user') === 'user' ? 'selected' : ''}>Thành viên</option>
                                            <option value="staff" ${u.role === 'staff' ? 'selected' : ''}>NV Duyệt đơn</option>
                                            <option value="support" ${u.role === 'support' ? 'selected' : ''}>CSKH</option>
                                          </select>
                                          <button type="button" class="admin-action-btn ${u.banned ? 'approve' : 'danger'}" data-admin-user-ban="${escapeHtml(u.username)}">
                                            ${u.banned ? 'Gỡ Ban' : 'Ban'}
                                          </button>
                                          <button type="button" class="admin-action-btn danger" data-admin-user-delete="${escapeHtml(u.username)}">
                                            Xóa
                                          </button>
                                        `
                                    }
                                  </div>
                                </td>
                              </tr>
                            `;
                          })
                          .join('')
                  }
                </tbody>
              </table>
            </div>
            <div class="admin-table-footer">
              <span>Tổng số: <strong>${filteredUsers.length}</strong> bản ghi</span>
              <div class="admin-pagination">
                <select id="admin-user-pagesize" class="admin-inline-select" style="padding:4px 8px;font-size:0.78rem;">
                  <option value="10" ${pageSize === 10 ? 'selected' : ''}>10 bản ghi / trang</option>
                  <option value="20" ${pageSize === 20 ? 'selected' : ''}>20 bản ghi / trang</option>
                  <option value="50" ${pageSize === 50 ? 'selected' : ''}>50 bản ghi / trang</option>
                </select>
                <button type="button" class="admin-page-btn" data-user-page="${this.adminUserPage - 1}" ${this.adminUserPage <= 1 ? 'disabled' : ''}>&lsaquo;</button>
                ${Array.from({ length: totalPages }, (_, i) => i + 1)
                  .map((p) => `<button type="button" class="admin-page-btn ${p === this.adminUserPage ? 'active' : ''}" data-user-page="${p}">${p}</button>`)
                  .join('')}
                <button type="button" class="admin-page-btn" data-user-page="${this.adminUserPage + 1}" ${this.adminUserPage >= totalPages ? 'disabled' : ''}>&rsaquo;</button>
              </div>
            </div>
          </div>
          <div class="cmd-users-bottom-grid">
            <div class="cmd-panel">
              <h3 class="cmd-panel-title">Mật khẩu trang quản trị</h3>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:0.86rem;color:var(--text-body);margin-bottom:10px;">
              <span>Mật khẩu trang quản trị đang sử dụng là:</span>
              <strong id="admin-current-pin-display" data-real-pw="${escapeHtml(this.getAdminPin())}" style="color:var(--pink);font-size:0.95rem;letter-spacing:1px;">••••••</strong>
              <button type="button" id="admin-current-pin-toggle" class="admin-action-btn" aria-label="Hiện hoặc ẩn mật khẩu trang quản trị" aria-pressed="false" title="Hiện / Ẩn mật khẩu" style="padding:3px 7px;display:inline-flex;align-items:center;">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              </button>
            </div>
            <form id="admin-pin-change-form" class="admin-toolbar">
              <div class="password-wrap" style="flex:1;min-width:200px;">
                <input name="newPin" type="password" minlength="4" class="admin-inline-input" placeholder="Nhập mật khẩu quản trị mới (từ 4 ký tự)..." required style="width:100%;">
                <button type="button" class="pw-toggle-btn" data-toggle-pw aria-label="Hiện hoặc ẩn mật khẩu mới" aria-pressed="false" title="Hiện / Ẩn mật khẩu mới">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                </button>
              </div>
              <button type="submit" class="admin-action-btn approve">Đổi mật khẩu quản trị</button>
            </form>
          </div>
          <div class="cmd-panel">
            <h3 class="cmd-panel-title">Cấu hình gửi mã OTP qua Gmail thật (EmailJS)</h3>
            <p style="font-size:0.82rem;color:var(--text-muted);margin-bottom:10px;">
              Nhập thông tin từ tài khoản EmailJS miễn phí (emailjs.com) để chức năng <strong>Quên mật khẩu</strong> gửi mã 6 số trực tiếp về Gmail người dùng. Nếu deploy lên Vercel, có thể đặt biến môi trường <code>GMAIL_USER</code> &amp; <code>GMAIL_APP_PASSWORD</code>.
            </p>
            <form id="admin-email-config-form" class="admin-toolbar">
              <input name="serviceId" class="admin-inline-input" value="${escapeHtml(this.loadEmailConfig().serviceId)}" placeholder="Service ID (vd: service_xxx)" style="flex:1;min-width:150px;">
              <input name="templateId" class="admin-inline-input" value="${escapeHtml(this.loadEmailConfig().templateId)}" placeholder="Template ID (vd: template_xxx)" style="flex:1;min-width:150px;">
              <input name="publicKey" class="admin-inline-input" value="${escapeHtml(this.loadEmailConfig().publicKey)}" placeholder="Public Key" style="flex:1;min-width:150px;">
              <button type="submit" class="admin-action-btn approve">Lưu cấu hình Gmail</button>
            </form>
          </div>
          <div class="cmd-panel">
            <h3 class="cmd-panel-title">Quản lí thông báo (${auditLogs.length})</h3>
            ${
              auditLogs.length === 0
                ? '<p style="font-size:0.84rem;color:var(--text-muted);">Chưa có thao tác quản trị nào được ghi lại.</p>'
                : `<div class="admin-audit-list">${auditLogs
                    .slice(0, 20)
                    .map(
                      (lg) => `
                      <div class="admin-audit-item">
                        <span><strong>${escapeHtml(lg.actor)}</strong>: ${escapeHtml(lg.action)} — ${escapeHtml(lg.detail)}</span>
                        <span style="color:var(--text-muted);">${escapeHtml(lg.at)}</span>
                      </div>`
                    )
                    .join('')}</div>`
            }
          </div>
          </div>
        `;
      } else if (this.adminTab === 'teamchat') {
        const msgs = this.loadTeamChat();
        const staffMembers = users
          .map((u, idx) => ({ ...u, _code: `TK${String(idx + 1).padStart(3, '0')}` }))
          .filter((u) => (u.role === 'staff' || u.role === 'support') && !u.banned);
        const totalMembers = 1 + staffMembers.length;
        tabContentHtml = `
          <div class="cmd-panel">
            <div class="admin-subpanel-head" style="margin:0;">
              <div>
                <h3 class="cmd-panel-title" style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px;">
                  <span>OSCALGEAR - nhóm nhân viên kĩ thuật</span>
                  <button type="button" id="admin-toggle-group-members-btn" class="admin-action-btn" style="font-size:0.82rem;padding:4px 12px;border-color:var(--pink);color:var(--pink);transform:translateY(-2px);">(${totalMembers} thành viên)</button>
                </h3>
                <div class="cmd-panel-sub">GROUP_OWNER: ADMIN &bull; BẤM VÀO (${totalMembers} THÀNH VIÊN) ĐỂ MỞ BẢNG THÔNG TIN NHÂN VIÊN</div>
              </div>
              <span class="admin-badge success">Chủ nhóm (Admin)</span>
            </div>
            <div id="admin-team-chat-box" class="team-chat-box">
              ${
                msgs.length === 0
                  ? '<p style="color:var(--text-muted);font-size:0.86rem;text-align:center;margin:20px 0;">Chưa có tin nhắn nào trong nhóm. Hãy nhắn tin chỉ đạo cho nhân viên duyệt đơn và CSKH!</p>'
                  : msgs
                      .map(
                        (m, i) => `
                        <div class="team-chat-msg ${m.isOwner ? 'me' : ''}">
                          <div class="team-chat-meta">
                            <strong>${m.isOwner ? '👑 Bạn (Chủ nhóm Admin)' : `👤 ${escapeHtml(m.sender)} (${escapeHtml(m.roleLabel || 'Nhân viên')})`}</strong>
                            <div style="display:flex;align-items:center;gap:8px;">
                              <span style="color:var(--text-muted);">${escapeHtml(m.at)}</span>
                              <button type="button" class="admin-action-btn danger" data-team-chat-del="${i}" style="padding:2px 7px;font-size:0.74rem;">Xóa</button>
                            </div>
                          </div>
                          <div style="font-size:0.9rem;color:var(--text-main);">${escapeHtml(m.text)}</div>
                        </div>`
                      )
                      .join('')
              }
            </div>
            <form id="admin-team-chat-form" class="admin-toolbar" style="margin:0;">
              <input name="text" class="admin-inline-input" required placeholder="Nhập tin nhắn gửi tới toàn bộ nhân viên kĩ thuật..." style="flex:1;min-width:220px;">
              <button type="submit" class="studio-btn-edit">Gửi tin nhắn</button>
            </form>
          </div>
        `;
      } else if (this.adminTab === 'payroll') {
        const now = new Date();
        const monthStr = `${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`;
        const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
        const closeDate = `${lastDay}/${monthStr}`;
        const payMonth = now.getMonth() === 11 ? 1 : now.getMonth() + 2;
        const payYear = now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear();
        const payDate = `05/${String(payMonth).padStart(2, '0')}/${payYear}`;
        const baseRate = 100000;
        const otRate = 150000;
        const latePenaltyPerMin = 2000;

        const shifts = this.loadAttendance();
        const bonusMap = this.loadBonusHours();
        const employees = users
          .map((u, idx) => ({ ...u, _code: `TK${String(idx + 1).padStart(3, '0')}` }))
          .filter((u) => u.role === 'staff' || u.role === 'support');

        const empRowsHtml =
          employees.length === 0
            ? '<tr><td colspan="9" style="text-align:center;color:var(--text-muted);padding:18px;">Chưa có nhân viên được phân quyền (NV Duyệt đơn / CSKH).</td></tr>'
            : employees
                .map((emp) => {
                  const empShifts = shifts.filter((s) => s.username === emp.username);
                  const active = empShifts.find((s) => !s.checkOutMs);
                  let totalHours = 0;
                  let otHours = 0;
                  let lateInCount = 0;
                  let lateOutCount = 0;
                  let lateMinutesTotal = 0;
                  empShifts.forEach((s) => {
                    if (s.isOffShift) return;
                    const h = s.checkOutMs
                      ? Number(s.durationHours || 0)
                      : Number(((Date.now() - s.checkInMs) / 3600000).toFixed(2));
                    totalHours += h;
                    if (h > 8) otHours += h - 8;
                    if (s.lateIn && Number(s.lateInMinutes || 0) >= 30) {
                      lateInCount += 1;
                      lateMinutesTotal += Number(s.lateInMinutes || 0);
                    }
                    if (s.lateOut && Number(s.lateOutMinutes || 0) >= 30) {
                      lateOutCount += 1;
                      lateMinutesTotal += Number(s.lateOutMinutes || 0);
                    }
                  });
                  const bonusH = Math.max(0, Number(bonusMap[emp.username] || 0));
                  totalHours = Number((totalHours + bonusH).toFixed(2));
                  otHours = Number(otHours.toFixed(2));
                  const regularHours = Math.max(0, Number((totalHours - otHours).toFixed(2)));
                  const otPay = Math.round(otHours * otRate);
                  const lateDeduction = lateMinutesTotal * latePenaltyPerMin;
                  const totalPay = Math.max(0, Math.round(regularHours * baseRate + otPay - lateDeduction));
                  const roleName = emp.role === 'staff' ? 'NV Duyệt đơn & Mã giảm' : 'Nhân viên CSKH';
                  return `
                    <tr>
                      <td><strong style="color:var(--pink);">${escapeHtml(emp._code)}</strong></td>
                      <td><strong>👤 ${escapeHtml(emp.username)}</strong><div style="font-size:0.75rem;color:var(--text-muted);">${escapeHtml(emp.contact || '')}</div></td>
                      <td><span class="admin-badge">${roleName}</span></td>
                      <td>${escapeHtml(emp.createdAt || 'Chưa rõ')}</td>
                      <td>${active ? '<span class="admin-badge success">Đang hoạt động</span>' : '<span class="admin-badge" style="opacity:0.75;">Ngoại tuyến</span>'}</td>
                      <td><strong>${empShifts.length} lần</strong></td>
                      <td><strong>${totalHours} giờ</strong>${bonusH > 0 ? `<div style="font-size:0.74rem;color:var(--status-green);font-weight:700;">(+${bonusH}h thêm)</div>` : ''}</td>
                      <td>
                        <div style="display:inline-flex;align-items:center;gap:6px;flex-wrap:nowrap;white-space:nowrap;">
                          <span class="admin-badge ${lateInCount ? 'danger' : 'success'}">Trễ vào: ${lateInCount}</span>
                          <span class="admin-badge ${lateOutCount ? 'danger' : 'success'}">Về trễ: ${lateOutCount}</span>
                        </div>
                        <div style="font-size:0.78rem;color:${lateMinutesTotal ? 'var(--status-danger)' : 'var(--text-muted)'};margin-top:5px;font-weight:700;">
                          ${lateMinutesTotal ? `Trễ ${lateMinutesTotal}p (-${formatVND(lateDeduction)})` : 'Không trễ (0₫)'}
                        </div>
                      </td>
                      <td><strong style="color:var(--pink);font-size:0.95rem;">${formatVND(totalPay)}</strong></td>
                    </tr>
                  `;
                })
                .join('');

        tabContentHtml = `
          <div class="cmd-panel">
            <div class="admin-subpanel-head" style="margin:0;">
              <div>
                <h3 class="cmd-panel-title">CÔNG TY TNHH CÔNG NGHỆ OSCAL GEAR VIỆT NAM</h3>
                <div class="cmd-panel-sub">Mã số thuế: <strong>3603891904</strong> &bull; Địa chỉ: <strong>289c/5 KP 2, Phường Long Bình, TP. Biên Hòa, Đồng Nai</strong></div>
              </div>
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <span class="admin-badge success">Kỳ lương: Tháng ${monthStr}</span>
                <button type="button" id="admin-close-payroll-btn" class="studio-btn-edit">Chốt công</button>
              </div>
            </div>
            <div class="cmd-kpi-row">
              <div class="cmd-kpi-chip"><div class="cmd-orbit-ring">100k</div><div><strong>Mức lương cơ bản</strong><span>100.000₫ / 1 giờ (OT 150k/h)</span></div></div>
              <div class="cmd-kpi-chip"><div class="cmd-orbit-ring">${closeDate.slice(0, 5)}</div><div><strong>Ngày chốt công</strong><span>${closeDate}</span></div></div>
              <div class="cmd-kpi-chip"><div class="cmd-orbit-ring">${payDate.slice(0, 5)}</div><div><strong>Ngày chi trả</strong><span>${payDate}</span></div></div>
              <div class="cmd-kpi-chip"><div class="cmd-orbit-ring">${employees.length}</div><div><strong>Tổng nhân sự</strong><span>${shifts.length} lượt chấm công</span></div></div>
            </div>
          </div>

          <div class="cmd-panel">
            <h3 class="cmd-panel-title">Bảng tổng hợp Chấm công &amp; Tính lương nhân viên</h3>
            <div class="admin-table-scroll">
              <table class="admin-data-table">
                <thead>
                  <tr>
                    <th>Mã NV</th>
                    <th>Họ tên / Tài khoản</th>
                    <th>Chức vụ phân quyền</th>
                    <th>Ngày vào làm</th>
                    <th>Trạng thái</th>
                    <th>Số lần chấm công</th>
                    <th>Tổng giờ làm</th>
                    <th>Đi trễ / Checkout trễ</th>
                    <th>Tổng lương</th>
                  </tr>
                </thead>
                <tbody>${empRowsHtml}</tbody>
              </table>
            </div>
          </div>

          <div class="cmd-panel">
            <h3 class="cmd-panel-title">Chi tiết từng lần Check-in / Check-out (${shifts.length})</h3>
            ${
              shifts.length === 0
                ? '<p style="color:var(--text-muted);font-size:0.86rem;">Chưa có lượt chấm công nào. Nhân viên bấm nút Check-in trong mục Tài khoản để bắt đầu tính công.</p>'
                : `
                <div class="admin-table-scroll">
                  <table class="admin-data-table">
                    <thead>
                      <tr>
                        <th>Nhân viên</th>
                        <th>Check-in</th>
                        <th>Check-out</th>
                        <th>Tổng giờ ca</th>
                        <th>Ghi nhận giờ giấc</th>
                        <th>Lương ca (100k/h)</th>
                        <th>Thao tác</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${shifts
                        .map((s, sIdx) => {
                          const h = s.isOffShift
                            ? 0
                            : s.checkOutMs
                              ? Number(s.durationHours || 0)
                              : Number(((Date.now() - s.checkInMs) / 3600000).toFixed(2));
                          const otH = s.isOffShift ? 0 : Math.max(0, Number((h - 8).toFixed(2)));
                          const shiftLateIn = !s.isOffShift && Number(s.lateInMinutes || 0) >= 30 ? Number(s.lateInMinutes || 0) : 0;
                          const shiftLateOut = !s.isOffShift && Number(s.lateOutMinutes || 0) >= 30 ? Number(s.lateOutMinutes || 0) : 0;
                          const shiftLateMins = shiftLateIn + shiftLateOut;
                          const shiftPenalty = shiftLateMins * latePenaltyPerMin;
                          const pay = s.isOffShift ? 0 : Math.max(0, Math.round((h - otH) * baseRate + otH * otRate - shiftPenalty));
                          return `
                            <tr>
                              <td><strong>👤 ${escapeHtml(s.username)}</strong><div style="font-size:0.74rem;color:var(--text-muted);">${escapeHtml(s.shiftName || '08:30–17:30')}</div></td>
                              <td>${escapeHtml(s.checkInText)}</td>
                              <td>${s.checkOutText ? escapeHtml(s.checkOutText) : '<span class="admin-badge success">Đang trong ca...</span>'}</td>
                              <td><strong>${s.isOffShift ? '0 giờ (Ngoài ca)' : `${h} giờ`}</strong></td>
                              <td>
                                ${
                                  s.isOffShift
                                    ? '<span class="admin-badge">Ngoài ca (Không tính/trừ lương)</span>'
                                    : `${shiftLateIn >= 30 ? `<span class="admin-badge danger">Trễ vào ${shiftLateIn}p</span>` : '<span class="admin-badge success">Vào đúng giờ</span>'}
                                       ${shiftLateOut >= 30 ? `<span class="admin-badge danger" style="margin-left:4px;">Trễ ra ${shiftLateOut}p</span>` : ''}`
                                }
                                ${shiftPenalty ? `<div style="font-size:0.74rem;color:var(--status-danger);margin-top:3px;">Trừ: -${formatVND(shiftPenalty)}</div>` : ''}
                              </td>
                              <td><strong style="color:var(--pink);">${formatVND(pay)}</strong></td>
                              <td><button type="button" class="admin-action-btn danger" data-payroll-del="${sIdx}">Xóa</button></td>
                            </tr>
                          `;
                        })
                        .join('')}
                    </tbody>
                  </table>
                </div>`
            }
          </div>
        `;
      } else if (this.adminTab === 'shifts') {
        const employees = users
          .map((u, idx) => ({ ...u, _code: `TK${String(idx + 1).padStart(3, '0')}` }))
          .filter((u) => u.role === 'staff' || u.role === 'support');
        const shiftList = this.loadShiftAssignments();

        const todayIso = new Date().toISOString().slice(0, 10);

        tabContentHtml = `
          <div class="cmd-panel">
            <div class="admin-subpanel-head" style="margin:0;">
              <div>
                <h3 class="cmd-panel-title">Phân ca làm việc theo từng ngày cho Nhân viên</h3>
                <div class="cmd-panel-sub">SHIFT_SCHEDULER // CHIA CA THEO NGÀY &bull; TỰ ĐỘNG ĐỒNG BỘ GIỜ CHECK-IN</div>
              </div>
              <span class="admin-badge success">${shiftList.length} lịch trực</span>
            </div>
            ${
              employees.length === 0
                ? '<p style="color:var(--text-muted);font-size:0.86rem;">Chưa có nhân viên được phân quyền. Hãy cấp quyền NV Duyệt đơn hoặc CSKH tại tab Tài khoản trước.</p>'
                : `
                <form id="admin-assign-shift-form" class="admin-toolbar" style="gap:10px;">
                  <select name="username" class="admin-inline-select" required style="min-width:170px;">
                    ${employees.map((e) => `<option value="${escapeHtml(e.username)}">${escapeHtml(e._code)} • ${escapeHtml(e.username)} (${e.role === 'staff' ? 'Duyệt đơn' : 'CSKH'})</option>`).join('')}
                  </select>
                  <select name="shiftPreset" class="admin-inline-select" required>
                    <option value="Ca 1|06:00|14:00">Ca 1 (06:00 - 14:00)</option>
                    <option value="Ca Sáng|06:00|10:00">Ca Sáng (06:00 - 10:00)</option>
                    <option value="Ca Trưa|10:00|14:00">Ca Trưa (10:00 - 14:00)</option>
                    <option value="Ca 2|14:00|22:00">Ca 2 (14:00 - 22:00)</option>
                    <option value="Ca Chiều|14:00|18:00">Ca Chiều (14:00 - 18:00)</option>
                    <option value="Ca Tối|18:00|22:00">Ca Tối (18:00 - 22:00)</option>
                    <option value="Ca 3 / Ca Đêm|22:00|06:00">Ca 3 / Ca Đêm (22:00 - 06:00)</option>
                  </select>
                  <input name="shiftDate" type="date" value="${todayIso}" required class="admin-inline-input" title="Chọn ngày làm việc">
                  <input name="task" class="admin-inline-input" required placeholder="Nhiệm vụ bàn giao (VD: Trực duyệt đơn & đóng gói)" style="flex:1;min-width:200px;">
                  <button type="submit" class="studio-btn-edit">+ Giao ca làm</button>
                </form>`
            }
          </div>

          <div class="cmd-panel">
            <h3 class="cmd-panel-title">Bảng lịch phân ca nhân viên hiện tại (${shiftList.length})</h3>
            ${
              shiftList.length === 0
                ? '<p style="color:var(--text-muted);font-size:0.86rem;">Chưa có nhân viên nào được xếp ca. Hãy dùng khung phía trên để giao ca!</p>'
                : `
                <div class="admin-table-scroll">
                  <table class="admin-data-table">
                    <thead>
                      <tr>
                        <th>Mã NV</th>
                        <th>Nhân viên</th>
                        <th>Ca làm việc</th>
                        <th>Giờ quy định</th>
                        <th>Lịch trực</th>
                        <th>Nhiệm vụ bàn giao</th>
                        <th>Trạng thái hiện tại</th>
                        <th>Thao tác</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${shiftList
                        .map((sh, idx) => {
                          const emp = employees.find((e) => e.username === sh.username);
                          const isOnline = this.isUserOnline(sh.username);
                          return `
                            <tr>
                              <td><strong style="color:var(--pink);">${escapeHtml(emp?._code || 'NV')}</strong></td>
                              <td><strong>👤 ${escapeHtml(sh.username)}</strong></td>
                              <td><span class="admin-badge">${escapeHtml(sh.shiftLabel)}</span></td>
                              <td><strong>${escapeHtml(sh.startTime)} – ${escapeHtml(sh.endTime)}</strong></td>
                              <td>${escapeHtml(sh.schedule)}</td>
                              <td>${escapeHtml(sh.task)}</td>
                              <td>${isOnline ? '<span class="admin-badge success">Đang trong ca</span>' : '<span class="admin-badge" style="opacity:0.75;">Chờ vào ca</span>'}</td>
                              <td><button type="button" class="admin-action-btn danger" data-shift-del="${idx}">Xóa ca</button></td>
                            </tr>
                          `;
                        })
                        .join('')}
                    </tbody>
                  </table>
                </div>`
            }
          </div>
        `;
      }

      this.adminBody.innerHTML = `
        <div class="cmd-shell">
          <div class="cmd-tabs-bar" role="tablist">
            <button type="button" class="cmd-tab-pill ${this.adminTab === 'overview' ? 'active' : ''}" data-admin-tab="overview">Tổng quan</button>
            ${canCatalog ? `<button type="button" class="cmd-tab-pill ${this.adminTab === 'catalog' ? 'active' : ''}" data-admin-tab="catalog">Sản phẩm</button>` : ''}
            ${canCatalog ? `<button type="button" class="cmd-tab-pill ${this.adminTab === 'coupons' ? 'active' : ''}" data-admin-tab="coupons">Mã giảm giá (${Object.keys(coupons).length})</button>` : ''}
            ${canOrders ? `<button type="button" class="cmd-tab-pill ${this.adminTab === 'orders' ? 'active' : ''}" data-admin-tab="orders">Đơn hàng (${orders.length})</button>` : ''}
            ${canFeedbacks ? `<button type="button" class="cmd-tab-pill ${this.adminTab === 'feedbacks' ? 'active' : ''}" data-admin-tab="feedbacks">CSKH &amp; Phản hồi (${totalFeedbackCount})</button>` : ''}
            ${canUsers ? `<button type="button" class="cmd-tab-pill ${this.adminTab === 'users' ? 'active' : ''}" data-admin-tab="users">Tài khoản &amp; Quản lí nhân sự (${users.length})</button>` : ''}
            <button type="button" class="cmd-tab-pill ${this.adminTab === 'shifts' ? 'active' : ''}" data-admin-tab="shifts">Phân ca</button>
            <button type="button" class="cmd-tab-pill ${this.adminTab === 'payroll' ? 'active' : ''}" data-admin-tab="payroll">Chấm công &amp; Tính lương</button>
            <button type="button" class="cmd-tab-pill ${this.adminTab === 'teamchat' ? 'active' : ''}" data-admin-tab="teamchat">OSCALGEAR - nhóm nhân viên kĩ thuật</button>
          </div>

          ${tabContentHtml}
        </div>
      `;

      const quickSearchEl = document.getElementById('cmd-quick-search');
      if (quickSearchEl && !quickSearchEl.dataset.bound) {
        quickSearchEl.dataset.bound = '1';
        quickSearchEl.addEventListener('keydown', (e) => {
          if (e.key !== 'Enter') return;
          e.preventDefault();
          const q = e.target.value.trim();
          if (!q) return;
          if (/^os-/i.test(q) || /^0\d{7,}$/.test(q) || orders.some((o) => String(o.orderCode || '').toLowerCase().includes(q.toLowerCase()))) {
            this.adminOrderQuery = q;
            this.adminTab = 'orders';
          } else if (/^tk\d+/i.test(q) || q.includes('@') || users.some((u) => String(u.username || '').toLowerCase().includes(q.toLowerCase()))) {
            this.adminUserQuery = q;
            this.adminTab = 'users';
          } else {
            this.adminProductQuery = q;
            this.adminTab = 'catalog';
          }
          this.renderAdminModal();
          this.showToast(`Đã lọc kết quả cho "${q}"`);
        });
      }

      this.adminBody.querySelectorAll('[data-admin-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (this._adminSelfEdit) return;
          this.adminTab = btn.dataset.adminTab;
          this.renderAdminModal();
          this.applyAdminStudioOverrides();
        });
      });

      document.getElementById('admin-toggle-group-members-btn')?.addEventListener('click', () => {
        this.openGroupMembersModal();
      });
      document.getElementById('admin-team-chat-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = String(new FormData(e.target).get('text') || '').trim();
        if (!text) return;
        this.postTeamChatMessage('Admin', 'Chủ nhóm', text, true);
        this.renderAdminModal();
      });
      this.adminBody.querySelectorAll('[data-team-chat-del]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const i = Number(btn.dataset.teamChatDel);
          const list = this.loadTeamChat();
          list.splice(i, 1);
          this.saveTeamChat(list);
          this.renderAdminModal();
        });
      });

      document.getElementById('admin-close-payroll-btn')?.addEventListener('click', () => {
        this.openPayrollSummaryModal();
      });

      document.getElementById('admin-assign-shift-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const username = String(fd.get('username') || '');
        const [shiftLabel, startTime, endTime] = String(fd.get('shiftPreset') || 'Ca 1|06:00|14:00').split('|');
        const rawDate = String(fd.get('shiftDate') || new Date().toISOString().slice(0, 10));
        const parts = rawDate.split('-');
        const schedule = parts.length === 3 ? `Ngày ${parts[2]}/${parts[1]}/${parts[0]}` : rawDate;
        const task = String(fd.get('task') || '').trim();
        if (!username || !task) return;
        const list = this.loadShiftAssignments().filter((s) => !(s.username === username && s.shiftDate === rawDate));
        list.unshift({
          username,
          shiftLabel,
          startTime,
          endTime,
          shiftDate: rawDate,
          schedule,
          task,
          assignedAt: new Date().toLocaleString('vi-VN'),
        });
        this.saveShiftAssignments(list);
        this.logAudit('Phân ca theo ngày', `${username}: ${shiftLabel} (${schedule})`);
        this.showToast(`Đã phân ${shiftLabel} (${schedule}) cho ${username}!`);
        this.renderAdminModal();
      });

      this.adminBody.querySelectorAll('[data-shift-del]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const i = Number(btn.dataset.shiftDel);
          const list = this.loadShiftAssignments();
          list.splice(i, 1);
          this.saveShiftAssignments(list);
          this.renderAdminModal();
        });
      });

      this.adminBody.querySelectorAll('[data-payroll-del]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const i = Number(btn.dataset.payrollDel);
          const list = this.loadAttendance();
          list.splice(i, 1);
          this.saveAttendance(list);
          this.renderAdminModal();
        });
      });

      this.adminBody.querySelectorAll('[data-overview-jump]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.adminTab = btn.dataset.overviewJump;
          this.renderAdminModal();
        });
      });

      document.getElementById('admin-open-add-product-btn')?.addEventListener('click', () => {
        this.openAdminAddProductModal();
      });

      document.getElementById('admin-open-add-article-btn')?.addEventListener('click', () => {
        const firstId = Object.keys(PRODUCTS)[0] || '';
        this.openAdminArticleEditorModal(firstId, true);
      });

      this.adminBody.querySelectorAll('[data-prod-view-article]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const pid = btn.dataset.prodViewArticle;
          const list = this.getProductArticlesList(pid);
          if (list.length >= 2) {
            this.openArticleListPickerModal(pid, 'view');
          } else {
            window.open(this.getArticleLiveUrl(pid, 0), '_blank', 'noopener');
          }
        });
      });

      this.adminBody.querySelectorAll('[data-prod-article]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const pid = btn.dataset.prodArticle;
          const list = this.getProductArticlesList(pid);
          if (list.length >= 2) {
            this.openArticleListPickerModal(pid, 'edit');
          } else {
            this.openAdminArticleEditorModal(pid, false, 0);
          }
        });
      });

      this.adminBody.querySelectorAll('[data-order-status-select]').forEach((sel) => {
        sel.addEventListener('change', () => {
          const idx = Number(sel.dataset.orderStatusSelect);
          const list = this.loadOrders();
          if (!list[idx]) return;
          list[idx].status = sel.value;
          try { localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(list)); } catch {}
          this.scheduleStoreDataSync('replace');
          this.logAudit('Cập nhật trạng thái đơn', `#${list[idx].orderCode} -> ${sel.value}`);
          this.showToast(`Đã chuyển đơn #${list[idx].orderCode} sang "${sel.value}"`);
          this.renderAdminModal();
        });
      });

      document.getElementById('admin-overview-period')?.addEventListener('change', (e) => {
        this.adminOverviewPeriod = e.target.value;
        this.renderAdminModal();
      });
      document.getElementById('admin-open-create-user-btn')?.addEventListener('click', () => {
        this.openAdminCreateUserModal();
      });
      this.adminBody.querySelectorAll('[data-admin-user-pw]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.openAdminChangeUserPwModal(btn.dataset.adminUserPw);
        });
      });

      document.getElementById('admin-order-search')?.addEventListener('input', (e) => {
        this.adminOrderQuery = e.target.value;
        this.renderAdminModal();
        const el = document.getElementById('admin-order-search');
        if (el) {
          el.focus();
          el.setSelectionRange(el.value.length, el.value.length);
        }
      });
      document.getElementById('admin-order-filter')?.addEventListener('change', (e) => {
        this.adminOrderFilter = e.target.value;
        this.renderAdminModal();
      });
      document.getElementById('admin-feedback-filter')?.addEventListener('change', (e) => {
        this.adminFeedbackFilter = e.target.value;
        this.renderAdminModal();
      });
      document.getElementById('admin-product-search')?.addEventListener('input', (e) => {
        this.adminProductQuery = e.target.value;
        this.renderAdminModal();
        const el = document.getElementById('admin-product-search');
        if (el) {
          el.focus();
          el.setSelectionRange(el.value.length, el.value.length);
        }
      });
      document.getElementById('admin-user-search')?.addEventListener('input', (e) => {
        this.adminUserQuery = e.target.value;
        this.adminUserPage = 1;
        this.renderAdminModal();
        const el = document.getElementById('admin-user-search');
        if (el) {
          el.focus();
          el.setSelectionRange(el.value.length, el.value.length);
        }
      });
      document.getElementById('admin-user-sort')?.addEventListener('change', (e) => {
        this.adminUserSort = e.target.value;
        this.adminUserPage = 1;
        this.renderAdminModal();
      });
      document.getElementById('admin-user-pagesize')?.addEventListener('change', (e) => {
        this.adminUserPageSize = Number(e.target.value) || 10;
        this.adminUserPage = 1;
        this.renderAdminModal();
      });
      this.adminBody.querySelectorAll('[data-user-page]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const p = Number(btn.dataset.userPage);
          if (p >= 1) {
            this.adminUserPage = p;
            this.renderAdminModal();
          }
        });
      });

      const adminCurPinToggle = document.getElementById('admin-current-pin-toggle');
      const adminCurPinVal = document.getElementById('admin-current-pin-display');
      adminCurPinToggle?.addEventListener('click', () => {
        if (!adminCurPinVal) return;
        const isShown = adminCurPinToggle.getAttribute('aria-pressed') === 'true';
        if (isShown) {
          adminCurPinVal.textContent = '••••••';
          adminCurPinToggle.setAttribute('aria-pressed', 'false');
          adminCurPinToggle.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';
        } else {
          adminCurPinVal.textContent = adminCurPinVal.dataset.realPw || '';
          adminCurPinToggle.setAttribute('aria-pressed', 'true');
          adminCurPinToggle.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>';
        }
      });

      document.getElementById('admin-pin-change-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const newPin = String(new FormData(e.target).get('newPin') || '').trim();
        if (newPin.length < 4) {
          this.showToast('Mật khẩu mới phải có ít nhất 4 ký tự.');
          return;
        }
        if (newPin === this.getAdminPin()) {
          this.showToast('Mật khẩu mới không được trùng với mật khẩu cũ.');
          return;
        }
        try { localStorage.setItem(ADMIN_PIN_STORAGE_KEY, newPin); } catch {}
        this.logAudit('Đổi mật khẩu trang quản trị', 'Đã xóa mật khẩu cũ và cập nhật mật khẩu mới');
        this.showToast('Đã đổi mật khẩu trang quản trị!');
        this.renderAdminModal();
      });

      document.getElementById('admin-email-config-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const cfg = {
          serviceId: String(fd.get('serviceId') || '').trim(),
          templateId: String(fd.get('templateId') || '').trim(),
          publicKey: String(fd.get('publicKey') || '').trim(),
        };
        this.saveEmailConfig(cfg);
        this.logAudit('Cấu hình Gmail OTP', cfg.serviceId ? 'Đã cập nhật EmailJS' : 'Đã xóa cấu hình EmailJS');
        this.showToast('Đã lưu cấu hình gửi Gmail thật!');
      });

      document.getElementById('admin-open-coupon-modal-btn')?.addEventListener('click', () => {
        let selectedProductIds = [];
        let applyAllProducts = true;

        document.getElementById('admin-add-coupon-modal')?.remove();
        document.body.insertAdjacentHTML(
          'beforeend',
          `
          <div id="admin-add-coupon-modal" class="checkout-modal open" role="dialog" aria-modal="true" aria-labelledby="admin-add-coupon-title" aria-hidden="false" style="z-index:99999;background:rgba(5,6,10,0.72);">
            <div class="checkout-dialog" style="max-width:520px;width:94vw;">
              <div class="checkout-header">
                <h2 id="admin-add-coupon-title">Thêm mã giảm giá mới</h2>
                <button type="button" id="close-admin-coupon-modal" aria-label="Đóng" style="font-size:1.5rem;line-height:1;">&times;</button>
              </div>
              <form id="admin-add-coupon-form" class="auth-form">
                <div class="auth-field">
                  <label for="ac-code">Tên mã giảm giá (chữ &amp; số, viết liền) *</label>
                  <input id="ac-code" name="code" type="text" placeholder="VD: VIP15 hoặc SALE200K" required style="text-transform:uppercase;">
                </div>
                <div class="auth-field">
                  <label for="ac-type">Loại giảm giá *</label>
                  <select id="ac-type" name="type" class="admin-inline-select" style="width:100%;">
                    <option value="percent">Giảm theo phần trăm (%)</option>
                    <option value="fixed">Giảm số tiền cố định (VNĐ)</option>
                  </select>
                </div>
                <div class="auth-field">
                  <label for="ac-value" id="ac-value-label">Số % muốn giảm (1 – 99) *</label>
                  <input id="ac-value" name="value" type="number" min="1" inputmode="numeric" placeholder="VD: 15 (tức giảm 15%)" required>
                </div>
                <div class="auth-field">
                  <label>Áp dụng cho sản phẩm nào *</label>
                  <button type="button" id="ac-open-scope-picker-btn" class="btn btn-secondary" style="width:100%;padding:9px 12px;font-size:0.86rem;">Chọn sản phẩm (Mặc định: Tất cả sản phẩm)</button>
                </div>
                <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:8px;">
                  <button type="button" id="cancel-admin-coupon-modal" class="btn btn-secondary">Hủy</button>
                  <button type="submit" class="btn btn-primary">Xác nhận thêm mã</button>
                </div>
              </form>
            </div>
          </div>
          `
        );
        const modal = document.getElementById('admin-add-coupon-modal');
        const closeM = () => modal?.remove();
        document.getElementById('close-admin-coupon-modal')?.addEventListener('click', closeM);
        document.getElementById('cancel-admin-coupon-modal')?.addEventListener('click', closeM);
        modal?.addEventListener('click', (e) => { if (e.target === modal) closeM(); });

        const scopeBtn = document.getElementById('ac-open-scope-picker-btn');
        const updateScopeSummary = () => {
          if (!scopeBtn) return;
          if (applyAllProducts || selectedProductIds.length === 0) {
            scopeBtn.textContent = 'Chọn sản phẩm (Mặc định: Tất cả sản phẩm)';
          } else {
            const names = selectedProductIds.map((id) => PRODUCTS[id]?.name || id);
            scopeBtn.textContent = `Chọn sản phẩm (Đã chọn ${names.length}: ${names.slice(0, 2).join(', ')}${names.length > 2 ? ` +${names.length - 2}` : ''})`;
          }
        };

        document.getElementById('ac-open-scope-picker-btn')?.addEventListener('click', () => {
          const tempSet = new Set(selectedProductIds);
          const allProds = Object.values(PRODUCTS).filter((p) => p && !p.hidden);
          document.getElementById('admin-coupon-scope-modal')?.remove();
          document.body.insertAdjacentHTML(
            'beforeend',
            `
            <div id="admin-coupon-scope-modal" class="checkout-modal open" role="dialog" aria-modal="true" aria-labelledby="admin-coupon-scope-title" aria-hidden="false" style="z-index:100001;background:rgba(5,6,10,0.72);">
              <div class="checkout-dialog" style="max-width:980px;width:95vw;max-height:88vh;display:flex;flex-direction:column;">
                <div class="checkout-header">
                  <h2 id="admin-coupon-scope-title">Chọn 1 hoặc nhiều sản phẩm áp dụng mã giảm giá</h2>
                  <button type="button" id="close-coupon-scope-picker" aria-label="Đóng" style="font-size:1.5rem;line-height:1;">&times;</button>
                </div>
                <div style="overflow-y:auto;padding-right:4px;flex:1;">
                  <div class="admin-newdrop-grid">
                    ${allProds
                      .map((p) => {
                        const imgSrc = `${this.assetPrefix}${p.image || ''}`.replace(/^(\.\.\/)+data:/, 'data:');
                        const catLabel = CATEGORY_LABELS[p.category] || p.category || 'OSCAL GEAR';
                        const isSel = tempSet.has(p.id);
                        return `
                          <div class="scope-prod-card" data-scope-card="${escapeHtml(p.id)}" style="border:1.5px solid ${isSel ? '#db2777' : '#f0d7e3'};border-radius:14px;padding:14px;background:${isSel ? '#fff5fa' : '#fff'};display:flex;flex-direction:column;gap:10px;cursor:pointer;">
                            <div style="display:grid;grid-template-columns:100px minmax(0,1fr);gap:12px;align-items:center;">
                              <div style="background:#fff7fa;border:1px solid #f3dce6;border-radius:10px;padding:6px;display:flex;align-items:center;justify-content:center;height:86px;">
                                <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(p.name)}" style="max-width:100%;max-height:74px;object-fit:contain;">
                              </div>
                              <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;">
                                <div style="background:#fff7fa;border:1px solid #f3dce6;border-radius:8px;padding:6px 8px;">
                                  <div style="font-size:0.65rem;font-weight:700;color:#8a6b78;text-transform:uppercase;">Mã SKU</div>
                                  <div style="font-size:0.78rem;font-weight:800;color:#29151e;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(p.sku || p.id)}</div>
                                </div>
                                <div style="background:#fff7fa;border:1px solid #f3dce6;border-radius:8px;padding:6px 8px;">
                                  <div style="font-size:0.65rem;font-weight:700;color:#8a6b78;text-transform:uppercase;">Giá bán</div>
                                  <div style="font-size:0.8rem;font-weight:800;color:#db2777;">${formatVND(p.price || 0)}</div>
                                </div>
                              </div>
                            </div>
                            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                              <div>
                                <div style="font-size:0.7rem;font-weight:800;color:#db2777;text-transform:uppercase;">${escapeHtml(catLabel)}</div>
                                <div style="font-weight:800;font-size:0.95rem;color:#29151e;">${escapeHtml(p.name)}</div>
                              </div>
                              <button type="button" class="btn ${isSel ? 'btn-primary' : 'btn-secondary'}" style="padding:7px 12px;font-size:0.8rem;white-space:nowrap;" data-toggle-scope-prod="${escapeHtml(p.id)}">${isSel ? 'Đã chọn ✓' : '+ Chọn'}</button>
                            </div>
                          </div>
                        `;
                      })
                      .join('')}
                  </div>
                </div>
                <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding-top:12px;border-top:1px solid #f0d7e3;margin-top:12px;">
                  <button type="button" id="scope-clear-btn" class="btn btn-secondary">Bỏ chọn hết</button>
                  <button type="button" id="scope-confirm-btn" class="btn btn-primary">Xác nhận (<span id="scope-sel-count">${tempSet.size}</span> sản phẩm)</button>
                </div>
              </div>
            </div>
            `
          );
          const smodal = document.getElementById('admin-coupon-scope-modal');
          const closeSm = () => smodal?.remove();
          document.getElementById('close-coupon-scope-picker')?.addEventListener('click', closeSm);
          smodal?.addEventListener('click', (e) => { if (e.target === smodal) closeSm(); });

          const syncCardState = (pid) => {
            const card = smodal.querySelector(`[data-scope-card="${CSS.escape(pid)}"]`);
            const btn = smodal.querySelector(`[data-toggle-scope-prod="${CSS.escape(pid)}"]`);
            const on = tempSet.has(pid);
            if (card) {
              card.style.borderColor = on ? '#db2777' : '#f0d7e3';
              card.style.background = on ? '#fff5fa' : '#fff';
            }
            if (btn) {
              btn.className = `btn ${on ? 'btn-primary' : 'btn-secondary'}`;
              btn.textContent = on ? 'Đã chọn ✓' : '+ Chọn';
            }
            const cnt = document.getElementById('scope-sel-count');
            if (cnt) cnt.textContent = String(tempSet.size);
          };

          smodal?.querySelectorAll('[data-scope-card]').forEach((card) => {
            card.addEventListener('click', () => {
              const pid = card.dataset.scopeCard;
              if (!pid) return;
              if (tempSet.has(pid)) tempSet.delete(pid);
              else tempSet.add(pid);
              syncCardState(pid);
            });
          });

          document.getElementById('scope-clear-btn')?.addEventListener('click', () => {
            const prev = Array.from(tempSet);
            tempSet.clear();
            prev.forEach(syncCardState);
          });

          document.getElementById('scope-confirm-btn')?.addEventListener('click', () => {
            selectedProductIds = Array.from(tempSet);
            applyAllProducts = selectedProductIds.length === 0;
            updateScopeSummary();
            closeSm();
          });
        });

        const typeSel = document.getElementById('ac-type');
        const valLabel = document.getElementById('ac-value-label');
        const valInput = document.getElementById('ac-value');
        typeSel?.addEventListener('change', () => {
          if (typeSel.value === 'fixed') {
            if (valLabel) valLabel.textContent = 'Số tiền giảm trực tiếp (VNĐ) *';
            if (valInput) valInput.placeholder = 'VD: 200000 (tức giảm 200.000₫)';
          } else {
            if (valLabel) valLabel.textContent = 'Số % muốn giảm (1 – 99) *';
            if (valInput) valInput.placeholder = 'VD: 15 (tức giảm 15%)';
          }
        });

        document.getElementById('admin-add-coupon-form')?.addEventListener('submit', (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          const code = String(fd.get('code') || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
          const type = String(fd.get('type') || 'percent');
          const value = Number(fd.get('value') || 0);
          if (!code || value <= 0) {
            this.showToast('Vui lòng nhập mã hợp lệ và giá trị lớn hơn 0.');
            return;
          }

          let scopeType = 'all';
          let scopeValues = [];
          let appliesToLabel = 'Tất cả sản phẩm';
          if (!applyAllProducts && selectedProductIds.length > 0) {
            scopeType = 'products';
            scopeValues = selectedProductIds.slice();
            const names = scopeValues.map((id) => PRODUCTS[id]?.name || id);
            appliesToLabel = names.length === 1 ? `Sản phẩm: ${names[0]}` : `${names.length} sản phẩm: ${names.join(', ')}`;
          }

          const map = this.getCoupons();
          map[code] = {
            type,
            value,
            label: type === 'percent' ? `Giảm ${value}%` : `Giảm ${formatVND(value)}`,
            scopeType,
            scopeValues,
            appliesToLabel,
            active: true,
          };
          this.saveCoupons(map);
          this.logAudit('Thêm mã giảm giá', `${code} (${map[code].label} — ${appliesToLabel})`);
          this.showToast(`Đã thêm mã ${code} (${appliesToLabel})`);
          closeM();
          this.renderAdminModal();
        });
      });

      document.getElementById('admin-open-newdrop-modal-btn')?.addEventListener('click', () => {
        const currentIds = this.getNewDropIds();
        const available = Object.values(PRODUCTS).filter((p) => p && !p.hidden && !currentIds.includes(p.id));
        const pickedSet = new Set();
        document.getElementById('admin-newdrop-picker-modal')?.remove();
        document.body.insertAdjacentHTML(
          'beforeend',
          `
          <div id="admin-newdrop-picker-modal" class="checkout-modal open" role="dialog" aria-modal="true" aria-labelledby="admin-newdrop-picker-title" aria-hidden="false" style="z-index:99999;background:rgba(5,6,10,0.72);">
            <div class="checkout-dialog" style="max-width:980px;width:95vw;max-height:88vh;display:flex;flex-direction:column;">
              <div class="checkout-header">
                <h2 id="admin-newdrop-picker-title">Chọn 1 hoặc nhiều sản phẩm thêm vào New Drop (${available.length} sản phẩm khả dụng)</h2>
                <button type="button" id="close-newdrop-picker" aria-label="Đóng" style="font-size:1.5rem;line-height:1;">&times;</button>
              </div>
              <div style="overflow-y:auto;padding-right:4px;flex:1;">
                <div class="admin-newdrop-grid">
                  ${
                    available.length === 0
                      ? '<p style="color:var(--text-muted);">Toàn bộ sản phẩm đã có trong New Drop.</p>'
                      : available
                          .map((p) => {
                            const imgSrc = `${this.assetPrefix}${p.image || ''}`.replace(/^(\.\.\/)+data:/, 'data:');
                            const catLabel = CATEGORY_LABELS[p.category] || p.category || 'OSCAL GEAR';
                            return `
                              <div data-newdrop-card="${escapeHtml(p.id)}" style="border:1.5px solid #f0d7e3;border-radius:14px;padding:14px;background:#fff;display:flex;flex-direction:column;gap:10px;box-shadow:0 4px 14px rgba(124,75,100,0.05);cursor:pointer;">
                                <div style="display:grid;grid-template-columns:112px minmax(0,1fr);gap:12px;align-items:center;">
                                  <div style="background:#fff7fa;border:1px solid #f3dce6;border-radius:10px;padding:8px;display:flex;align-items:center;justify-content:center;height:96px;">
                                    <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(p.name)}" style="max-width:100%;max-height:80px;object-fit:contain;">
                                  </div>
                                  <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;">
                                    <div style="background:#fff7fa;border:1px solid #f3dce6;border-radius:8px;padding:6px 8px;">
                                      <div style="font-size:0.65rem;font-weight:700;color:#8a6b78;text-transform:uppercase;">Mã SKU</div>
                                      <div style="font-size:0.78rem;font-weight:800;color:#29151e;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(p.sku || p.id)}</div>
                                    </div>
                                    <div style="background:#fff7fa;border:1px solid #f3dce6;border-radius:8px;padding:6px 8px;">
                                      <div style="font-size:0.65rem;font-weight:700;color:#8a6b78;text-transform:uppercase;">Trạng thái</div>
                                      <div style="font-size:0.78rem;font-weight:800;color:#059669;">Đang bán</div>
                                    </div>
                                    <div style="background:#fff7fa;border:1px solid #f3dce6;border-radius:8px;padding:6px 8px;">
                                      <div style="font-size:0.65rem;font-weight:700;color:#8a6b78;text-transform:uppercase;">Giá hiện tại</div>
                                      <div style="font-size:0.82rem;font-weight:800;color:#db2777;">${formatVND(p.price || 0)}</div>
                                    </div>
                                    <div style="background:#fff7fa;border:1px solid #f3dce6;border-radius:8px;padding:6px 8px;">
                                      <div style="font-size:0.65rem;font-weight:700;color:#8a6b78;text-transform:uppercase;">Tồn kho</div>
                                      <div style="font-size:0.78rem;font-weight:800;color:#29151e;">${p.stock ?? 10} sản phẩm</div>
                                    </div>
                                  </div>
                                </div>
                                <div>
                                  <div style="font-size:0.72rem;font-weight:800;color:#db2777;text-transform:uppercase;">${escapeHtml(catLabel)} • ${escapeHtml(p.sku || '')}</div>
                                  <div style="font-weight:800;font-size:1rem;color:#29151e;margin-top:2px;">${escapeHtml(p.name)}</div>
                                </div>
                                <button type="button" class="btn btn-secondary" style="width:100%;padding:9px 12px;font-size:0.85rem;margin-top:auto;" data-pick-newdrop="${escapeHtml(p.id)}">+ Chọn sản phẩm</button>
                              </div>
                            `;
                          })
                          .join('')
                  }
                </div>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding-top:12px;border-top:1px solid #f0d7e3;margin-top:12px;flex-wrap:wrap;">
                <div style="display:flex;gap:8px;">
                  <button type="button" id="newdrop-select-all-btn" class="btn btn-secondary">Chọn tất cả</button>
                  <button type="button" id="newdrop-clear-btn" class="btn btn-secondary">Bỏ chọn hết</button>
                </div>
                <button type="button" id="newdrop-confirm-btn" class="btn btn-primary" disabled>Xác nhận thêm (<span id="newdrop-sel-count">0</span> sản phẩm)</button>
              </div>
            </div>
          </div>
          `
        );
        const modal = document.getElementById('admin-newdrop-picker-modal');
        const closeM = () => modal?.remove();
        document.getElementById('close-newdrop-picker')?.addEventListener('click', closeM);
        modal?.addEventListener('click', (e) => { if (e.target === modal) closeM(); });

        const syncNewDropCard = (pid) => {
          const card = modal.querySelector(`[data-newdrop-card="${CSS.escape(pid)}"]`);
          const btn = modal.querySelector(`[data-pick-newdrop="${CSS.escape(pid)}"]`);
          const on = pickedSet.has(pid);
          if (card) {
            card.style.borderColor = on ? '#db2777' : '#f0d7e3';
            card.style.background = on ? '#fff5fa' : '#fff';
          }
          if (btn) {
            btn.className = `btn ${on ? 'btn-primary' : 'btn-secondary'}`;
            btn.textContent = on ? 'Đã chọn ✓' : '+ Chọn sản phẩm';
          }
          const cnt = document.getElementById('newdrop-sel-count');
          const confirmBtn = document.getElementById('newdrop-confirm-btn');
          if (cnt) cnt.textContent = String(pickedSet.size);
          if (confirmBtn) confirmBtn.disabled = pickedSet.size === 0;
        };

        modal?.querySelectorAll('[data-newdrop-card]').forEach((card) => {
          card.addEventListener('click', () => {
            const pid = card.dataset.newdropCard;
            if (!pid) return;
            if (pickedSet.has(pid)) pickedSet.delete(pid);
            else pickedSet.add(pid);
            syncNewDropCard(pid);
          });
        });

        document.getElementById('newdrop-select-all-btn')?.addEventListener('click', () => {
          available.forEach((p) => {
            pickedSet.add(p.id);
            syncNewDropCard(p.id);
          });
        });

        document.getElementById('newdrop-clear-btn')?.addEventListener('click', () => {
          const prev = Array.from(pickedSet);
          pickedSet.clear();
          prev.forEach(syncNewDropCard);
        });

        document.getElementById('newdrop-confirm-btn')?.addEventListener('click', () => {
          const selected = Array.from(pickedSet).filter((id) => Boolean(PRODUCTS[id]));
          if (!selected.length) return;
          const ids = this.getNewDropIds();
          const addedNames = [];
          selected.forEach((pid) => {
            if (!ids.includes(pid)) {
              ids.push(pid);
              addedNames.push(PRODUCTS[pid].name);
            }
          });
          this.saveNewDropIds(ids);
          if (addedNames.length > 0) {
            this.logAudit('Thêm sản phẩm New Drop', addedNames.join(', '));
            this.showToast(
              addedNames.length === 1
                ? `Đã thêm "${addedNames[0]}" vào New Drop!`
                : `Đã thêm ${addedNames.length} sản phẩm vào New Drop!`
            );
          }
          closeM();
          this.renderAdminModal();
        });
      });

      this.adminBody.querySelectorAll('[data-coupon-toggle]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const code = btn.dataset.couponToggle;
          const map = this.getCoupons();
          if (!map[code]) return;
          map[code].active = map[code].active === false;
          this.saveCoupons(map);
          this.logAudit('Bật/tắt mã giảm giá', `${code} -> ${map[code].active ? 'Bật' : 'Tắt'}`);
          this.renderAdminModal();
        });
      });

      this.adminBody.querySelectorAll('[data-coupon-delete]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const code = btn.dataset.couponDelete;
          const map = this.getCoupons();
          delete map[code];
          this.saveCoupons(map);
          this.logAudit('Xóa mã giảm giá', code);
          this.renderAdminModal();
        });
      });

      this.adminBody.querySelectorAll('[data-newdrop-remove]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.newdropRemove;
          const ids = this.getNewDropIds().filter((x) => x !== id);
          this.saveNewDropIds(ids);
          this.logAudit('Bỏ sản phẩm New Drop', PRODUCTS[id]?.name || id);
          this.showToast('Đã bỏ sản phẩm khỏi mục New Drop.');
          this.renderAdminModal();
        });
      });

      this.adminBody.querySelectorAll('[data-prod-save]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.prodSave;
          const price = Number(this.adminBody.querySelector(`[data-prod-price="${id}"]`)?.value || 0);
          const stock = Number(this.adminBody.querySelector(`[data-prod-stock="${id}"]`)?.value || 0);
          const image = (this.adminBody.querySelector(`[data-prod-image="${id}"]`)?.value || '').trim();
          if (price <= 0 || stock < 0) return;
          const ov = this.loadProductOverrides();
          ov[id] = { ...(ov[id] || {}), price, stock };
          if (image) ov[id].image = image;
          this.saveProductOverrides(ov);
          this.applyProductOverrides();
          this.logAudit('Cập nhật sản phẩm', `${PRODUCTS[id]?.name || id}: ${formatVND(price)}, Tồn ${stock}`);
          this.showToast(`Đã lưu thông tin & ảnh cho ${PRODUCTS[id]?.name || id}`);
          this.renderAdminModal();
        });
      });

      document.getElementById('admin-create-user-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const username = String(fd.get('username') || '').trim();
        const contact = String(fd.get('contact') || '').trim();
        const password = String(fd.get('password') || '');
        const role = String(fd.get('role') || 'user');
        if (!/^[a-zA-Z0-9_.-]{3,24}$/.test(username)) {
          this.showToast('Tên đăng nhập 3–24 ký tự (chữ, số, _, ., -).');
          return;
        }
        if (password.length < 6) {
          this.showToast('Mật khẩu phải có ít nhất 6 ký tự.');
          return;
        }
        const list = this.loadUsers();
        if (list.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
          this.showToast('Tên đăng nhập này đã tồn tại.');
          return;
        }
        list.push({
          username,
          password,
          contact: contact || 'Chưa cập nhật',
          role,
          banned: false,
          cart: [],
          createdAt: new Date().toLocaleString('vi-VN'),
        });
        this.saveUsers(list);
        this.logAudit('Tạo tài khoản mới', `${username} (${role})`);
        this.showToast(`Đã tạo tài khoản ${username} thành công!`);
        this.renderAdminModal();
      });

      this.adminBody.querySelectorAll('[data-prod-image-file]').forEach((input) => {
        input.addEventListener('change', async (e) => {
          const id = input.dataset.prodImageFile;
          const file = e.target.files?.[0];
          if (!file || !id) return;
          const dataUrl = await this.compressImageFile(file, 700);
          const ov = this.loadProductOverrides();
          ov[id] = { ...(ov[id] || {}), image: dataUrl };
          this.saveProductOverrides(ov);
          this.applyProductOverrides();
          this.logAudit('Đổi ảnh sản phẩm', PRODUCTS[id]?.name || id);
          this.showToast(`Đã đổi ảnh cho ${PRODUCTS[id]?.name || id}!`);
          this.renderAdminModal();
        });
      });

      this.adminBody.querySelectorAll('[data-prod-image-reset]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.prodImageReset;
          const ov = this.loadProductOverrides();
          if (ov[id]) delete ov[id].image;
          this.saveProductOverrides(ov);
          this.applyProductOverrides();
          this.logAudit('Khôi phục ảnh gốc', PRODUCTS[id]?.name || id);
          this.showToast(`Đã khôi phục ảnh gốc cho ${PRODUCTS[id]?.name || id}`);
          this.renderAdminModal();
        });
      });

      document.getElementById('admin-reset-order-btn')?.addEventListener('click', () => {
        try { localStorage.removeItem(PRODUCT_ORDER_STORAGE_KEY); } catch {}
        this.logAudit('Khôi phục vị trí sản phẩm', 'Về thứ tự mặc định');
        this.showToast('Đã khôi phục thứ tự 26 sản phẩm mặc định!');
        this.renderAdminModal();
      });

      this.adminBody.querySelectorAll('[data-prod-move]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.prodId;
          const dir = btn.dataset.prodMove;
          const order = this.getOrderedProducts().map((p) => p.id);
          const idx = order.indexOf(id);
          if (idx === -1) return;
          const swapIdx = dir === 'up' ? idx - 1 : idx + 1;
          if (swapIdx < 0 || swapIdx >= order.length) return;
          [order[idx], order[swapIdx]] = [order[swapIdx], order[idx]];
          this.saveProductOrder(order);
          this.applyProductOverrides();
          this.renderAdminModal();
        });
      });

      let dragSrcId = null;
      const dragList = document.getElementById('admin-prod-drag-list');
      dragList?.querySelectorAll('.admin-prod-card').forEach((card) => {
        card.addEventListener('dragstart', (e) => {
          dragSrcId = card.dataset.prodDragId;
          card.classList.add('dragging');
          if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
        });
        card.addEventListener('dragend', () => {
          card.classList.remove('dragging');
          dragList.querySelectorAll('.admin-prod-card').forEach((c) => c.classList.remove('drag-over'));
        });
        card.addEventListener('dragover', (e) => {
          e.preventDefault();
          if (card.dataset.prodDragId !== dragSrcId) {
            card.classList.add('drag-over');
          }
        });
        card.addEventListener('dragleave', () => {
          card.classList.remove('drag-over');
        });
        card.addEventListener('drop', (e) => {
          e.preventDefault();
          card.classList.remove('drag-over');
          const targetId = card.dataset.prodDragId;
          if (!dragSrcId || !targetId || dragSrcId === targetId) return;
          const order = this.getOrderedProducts().map((p) => p.id);
          const fromIdx = order.indexOf(dragSrcId);
          const toIdx = order.indexOf(targetId);
          if (fromIdx === -1 || toIdx === -1) return;
          order.splice(fromIdx, 1);
          order.splice(toIdx, 0, dragSrcId);
          this.saveProductOrder(order);
          this.applyProductOverrides();
          this.logAudit('Kéo thả đổi vị trí sản phẩm', `${PRODUCTS[dragSrcId]?.name || dragSrcId} -> #${toIdx + 1}`);
          this.showToast(`Đã chuyển "${PRODUCTS[dragSrcId]?.name || dragSrcId}" sang vị trí #${toIdx + 1}`);
          this.renderAdminModal();
        });
      });

      this.adminBody.querySelectorAll('[data-prod-toggle-hide]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.prodToggleHide;
          const ov = this.loadProductOverrides();
          const curHidden = Boolean(ov[id]?.hidden);
          ov[id] = { ...(ov[id] || {}), hidden: !curHidden };
          this.saveProductOverrides(ov);
          this.applyProductOverrides();
          this.logAudit('Ẩn/Hiện sản phẩm', `${PRODUCTS[id]?.name || id} -> ${!curHidden ? 'Ẩn' : 'Hiện'}`);
          this.renderAdminModal();
        });
      });

      this.adminBody.querySelectorAll('[data-admin-order-action]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.orderIndex);
          const action = btn.dataset.adminOrderAction;
          const list = this.loadOrders();
          if (!list[idx]) return;
          const code = list[idx].orderCode;
          if (action === 'approve') {
            list[idx].status = 'Chờ lấy hàng';
            this.logAudit('Xác nhận đơn hàng', `#${code} -> Chờ lấy hàng`);
          } else if (action === 'pack') {
            list[idx].status = 'Chờ giao hàng';
            this.logAudit('Cập nhật đơn hàng', `#${code} -> Chờ giao hàng`);
          } else if (action === 'ship') {
            list[idx].status = 'Đang giao';
            this.logAudit('Đã lấy hàng & đang giao', `#${code} -> Đang giao`);
          } else if (action === 'complete') {
            list[idx].status = 'Giao thành công';
            this.logAudit('Hoàn thành đơn hàng', `#${code} -> Giao thành công`);
          } else if (action === 'reject' || action === 'cancel') {
            list[idx].status = 'Đã hủy';
            this.logAudit('Hủy đơn hàng', `#${code} -> Đã hủy`);
          } else if (action === 'return') {
            list[idx].status = 'Trả hàng';
            this.logAudit('Trả hàng', `#${code} -> Trả hàng`);
          } else if (action === 'togglePaid') {
            list[idx].paid = !list[idx].paid;
            this.logAudit('Cập nhật thanh toán', `#${code} -> ${list[idx].paid ? 'Đã nhận tiền' : 'Chưa nhận tiền'}`);
          } else if (action === 'saveNote') {
            list[idx].adminNote = this.adminBody.querySelector(`[data-order-note-input="${idx}"]`)?.value.trim() || '';
            this.logAudit('Ghi chú đơn hàng', `#${code}`);
          } else if (action === 'print') {
            this.printShippingSlip(list[idx]);
            return;
          } else if (action === 'delete') {
            list.splice(idx, 1);
            this.logAudit('Xóa đơn hàng', `#${code}`);
          }
          try {
            localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(list));
            this.scheduleStoreDataSync('replace');
          } catch {
            // Ignore storage error
          }
          this.showToast('Đã cập nhật đơn hàng.');
          this.renderAdminModal();
        });
      });

      this.adminBody.querySelectorAll('[data-admin-toggle-detail]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const el = document.getElementById(btn.dataset.adminToggleDetail);
          if (el) el.hidden = !el.hidden;
        });
      });

      this.adminBody.querySelectorAll('[data-admin-toggle-reply]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const el = document.getElementById(btn.dataset.adminToggleReply);
          if (el) el.hidden = !el.hidden;
        });
      });

      this.adminBody.querySelectorAll('[data-fb-priority]').forEach((sel) => {
        sel.addEventListener('change', () => {
          const idx = Number(sel.dataset.fbPriority);
          const list = this.loadFeedbacks();
          if (!list[idx]) return;
          list[idx].priority = sel.value;
          try { localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(list)); } catch {}
          this.renderAdminModal();
        });
      });

      this.adminBody.querySelectorAll('[data-consult-priority]').forEach((sel) => {
        sel.addEventListener('change', () => {
          const idx = Number(sel.dataset.consultPriority);
          const list = this.loadConsults();
          if (!list[idx]) return;
          list[idx].priority = sel.value;
          try { localStorage.setItem(CONSULT_STORAGE_KEY, JSON.stringify(list)); } catch {}
          this.renderAdminModal();
        });
      });

      this.adminBody.querySelectorAll('.admin-reply-form').forEach((form) => {
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const kind = form.dataset.replyKind;
          const idx = Number(form.dataset.replyIndex);
          const replyText = form.querySelector('textarea')?.value.trim() || '';
          if (!replyText) return;
          const repliedAt = new Date().toLocaleString('vi-VN');

          if (kind === 'fb') {
            const list = this.loadFeedbacks();
            if (!list[idx]) return;
            list[idx].adminReply = replyText;
            list[idx].adminRepliedAt = repliedAt;
            list[idx].resolved = true;
            try { localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(list)); } catch {}
            this.logAudit('Trả lời feedback', `#${list[idx].code}`);
          } else {
            const list = this.loadConsults();
            if (!list[idx]) return;
            list[idx].adminReply = replyText;
            list[idx].adminRepliedAt = repliedAt;
            list[idx].resolved = true;
            try { localStorage.setItem(CONSULT_STORAGE_KEY, JSON.stringify(list)); } catch {}
            this.logAudit('Trả lời tư vấn', `#${list[idx].code}`);
          }

          this.renderFeedbackHistory();
          this.renderConsultHistory();
          this.scheduleStoreDataSync('replace');
          this.showToast('Đã gửi phản hồi tới Lịch sử yêu cầu của khách hàng!');
          this.renderAdminModal();
        });
      });

      this.adminBody.querySelectorAll('[data-admin-fb-action]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.fbIndex);
          const action = btn.dataset.adminFbAction;
          const list = this.loadFeedbacks();
          if (!list[idx]) return;
          if (action === 'resolve') {
            list[idx].resolved = true;
            this.logAudit('Đánh dấu xử lý feedback', `#${list[idx].code}`);
          } else if (action === 'delete') {
            this.logAudit('Xóa feedback', `#${list[idx].code}`);
            list.splice(idx, 1);
          }
          try { localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(list)); } catch {}
          this.scheduleStoreDataSync('replace');
          this.renderFeedbackHistory();
          this.renderConsultHistory();
          this.renderAdminModal();
        });
      });

      this.adminBody.querySelectorAll('[data-admin-consult-action]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.consultIndex);
          const action = btn.dataset.adminConsultAction;
          const list = this.loadConsults();
          if (!list[idx]) return;
          if (action === 'resolve') {
            list[idx].resolved = true;
            this.logAudit('Đánh dấu xử lý tư vấn', `#${list[idx].code}`);
          } else if (action === 'delete') {
            this.logAudit('Xóa tư vấn', `#${list[idx].code}`);
            list.splice(idx, 1);
          }
          try { localStorage.setItem(CONSULT_STORAGE_KEY, JSON.stringify(list)); } catch {}
          this.scheduleStoreDataSync('replace');
          this.renderConsultHistory();
          this.renderAdminModal();
        });
      });

      this.adminBody.querySelectorAll('[data-admin-user-role]').forEach((sel) => {
        sel.addEventListener('change', () => {
          const targetUsername = sel.dataset.adminUserRole;
          if (!targetUsername || targetUsername === ADMIN_USERNAME) return;
          const list = this.loadUsers();
          const target = list.find((u) => u.username === targetUsername);
          if (!target) return;
          target.role = sel.value;
          this.saveUsers(list);
          this.logAudit('Phân quyền tài khoản', `${target.username} -> ${sel.value}`);
          this.showToast(`Đã cập nhật quyền cho ${target.username}`);
          this.renderAdminModal();
        });
      });

      this.adminBody.querySelectorAll('[data-admin-user-ban]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const targetUsername = btn.dataset.adminUserBan;
          if (!targetUsername || targetUsername === ADMIN_USERNAME) return;
          const list = this.loadUsers();
          const target = list.find((u) => u.username === targetUsername);
          if (!target) return;
          target.banned = !target.banned;
          this.saveUsers(list);
          this.logAudit(target.banned ? 'Ban tài khoản' : 'Gỡ Ban tài khoản', target.username);
          this.showToast(
            target.banned
              ? `Đã Ban tài khoản ${target.username}.`
              : `Đã gỡ Ban cho tài khoản ${target.username}.`
          );
          this.renderAdminModal();
        });
      });

      this.adminBody.querySelectorAll('[data-admin-user-delete]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const targetUsername = btn.dataset.adminUserDelete;
          if (!targetUsername || targetUsername === ADMIN_USERNAME) return;
          const list = this.loadUsers();
          const nextList = list.filter((u) => u.username !== targetUsername);
          if (nextList.length === list.length) return;
          this.saveUsers(nextList);
          try {
            if (localStorage.getItem(SESSION_STORAGE_KEY) === targetUsername) {
              localStorage.removeItem(SESSION_STORAGE_KEY);
              this.currentUser = null;
              this.cart = [];
              localStorage.removeItem(CART_STORAGE_KEY);
              this.renderCart();
              this.updateAuthHeader();
            }
          } catch {}
          this.logAudit('Xóa tài khoản', targetUsername);
          this.showToast(`Đã xóa vĩnh viễn tài khoản ${targetUsername}.`);
          this.renderAdminModal();
        });
      });

      this.adminBody.querySelectorAll('[data-admin-open-user]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.openAdminUserDetailModal(btn.dataset.adminOpenUser);
        });
      });
    }

    openAdminUserDetailModal(username) {
      const user = this.loadUsers().find((u) => u.username === username);
      if (!user) return;
      if (!document.getElementById('drawer-backdrop')) {
        document.body.insertAdjacentHTML('beforeend', '<div id="drawer-backdrop" class="drawer-backdrop" aria-hidden="true"></div>');
        this.drawerBackdrop = document.getElementById('drawer-backdrop');
      }
      let modal = document.getElementById('admin-user-detail-modal');
      if (!modal) {
        document.body.insertAdjacentHTML(
          'beforeend',
          `
          <div id="admin-user-detail-modal" class="checkout-modal" role="dialog" aria-modal="true" aria-labelledby="admin-user-modal-title" aria-hidden="true">
            <div class="checkout-dialog" style="width:min(460px,100%);">
              <div class="checkout-header">
                <h2 id="admin-user-modal-title">Thông tin tài khoản</h2>
                <button id="close-admin-user-modal-btn" type="button" aria-label="Đóng thông tin tài khoản" style="font-size:1.5rem;line-height:1;">&times;</button>
              </div>
              <div id="admin-user-modal-body"></div>
            </div>
          </div>
          `
        );
        modal = document.getElementById('admin-user-detail-modal');
        const closeFn = () => {
          modal?.classList.remove('open');
          this.drawerBackdrop?.classList.remove('open');
          modal?.setAttribute('aria-hidden', 'true');
          this.drawerBackdrop?.setAttribute('aria-hidden', 'true');
        };
        document.getElementById('close-admin-user-modal-btn')?.addEventListener('click', closeFn);
        this.drawerBackdrop?.addEventListener('click', closeFn);
      }

      const titleEl = document.getElementById('admin-user-modal-title');
      if (titleEl) titleEl.textContent = `Chi tiết tài khoản — ${user.username}`;
      const cartCount = (user.cart || []).reduce((s, i) => s + (i.qty || 0), 0);
      const isOwnerAcc = user.username === ADMIN_USERNAME;
      const bodyEl = document.getElementById('admin-user-modal-body');
      if (bodyEl) {
        bodyEl.innerHTML = `
          <div class="auth-account-box">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
              <strong style="font-size:1.05rem;">${isOwnerAcc ? '👑' : '👤'} ${escapeHtml(user.username)}</strong>
              <span class="admin-badge ${user.banned ? 'danger' : 'success'}">
                ${isOwnerAcc ? 'Chính chủ (Admin)' : user.banned ? 'Đã bị Ban' : user.role === 'staff' ? 'NV Duyệt đơn' : user.role === 'support' ? 'CSKH' : 'Thành viên'}
              </span>
            </div>
            <div style="font-size:0.88rem;display:grid;gap:8px;color:var(--text-body);">
              <div><strong>Tên người dùng:</strong> ${escapeHtml(user.username)}</div>
              <div><strong>Tạo lúc:</strong> ${escapeHtml(user.createdAt || 'Chưa rõ')}</div>
              <div><strong>Liên hệ:</strong> ${escapeHtml(user.contact || 'Chưa cập nhật')}</div>
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <strong>Mật khẩu:</strong>
                <span id="admin-modal-pw-val" data-real-pw="${escapeHtml(user.password || '')}" style="font-weight:700;color:var(--pink);letter-spacing:1px;">••••••••</span>
                <button type="button" id="admin-modal-pw-toggle" class="admin-action-btn" aria-label="Hiện hoặc ẩn mật khẩu" aria-pressed="false" title="Hiện / Ẩn mật khẩu" style="padding:3px 7px;display:inline-flex;align-items:center;">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                </button>
              </div>
              <div><strong>Giỏ hàng:</strong> ${cartCount} sản phẩm</div>
            </div>
          </div>
        `;
        const pwBtn = document.getElementById('admin-modal-pw-toggle');
        const pwVal = document.getElementById('admin-modal-pw-val');
        pwBtn?.addEventListener('click', () => {
          if (!pwVal) return;
          const isShown = pwBtn.getAttribute('aria-pressed') === 'true';
          if (isShown) {
            pwVal.textContent = '••••••••';
            pwBtn.setAttribute('aria-pressed', 'false');
            pwBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';
          } else {
            pwVal.textContent = pwVal.dataset.realPw || '';
            pwBtn.setAttribute('aria-pressed', 'true');
            pwBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>';
          }
        });
      }

      modal.classList.add('open');
      this.drawerBackdrop?.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
      this.drawerBackdrop?.setAttribute('aria-hidden', 'false');
    }

    openAdminCreateUserModal() {
      if (!document.getElementById('drawer-backdrop')) {
        document.body.insertAdjacentHTML('beforeend', '<div id="drawer-backdrop" class="drawer-backdrop" aria-hidden="true"></div>');
        this.drawerBackdrop = document.getElementById('drawer-backdrop');
      }
      let modal = document.getElementById('admin-user-detail-modal');
      if (!modal) {
        this.openAdminUserDetailModal(ADMIN_USERNAME);
        modal = document.getElementById('admin-user-detail-modal');
      }
      const titleEl = document.getElementById('admin-user-modal-title');
      const bodyEl = document.getElementById('admin-user-modal-body');
      if (titleEl) titleEl.textContent = 'Thêm tài khoản mới';
      if (bodyEl) {
        bodyEl.innerHTML = `
          <form id="admin-modal-create-user-form" class="auth-form">
            <div class="auth-field">
              <label for="adm-new-username">Tên đăng nhập</label>
              <input id="adm-new-username" name="username" type="text" required minlength="3" placeholder="Từ 3 ký tự...">
            </div>
            <div class="auth-field">
              <label for="adm-new-contact">Email (Gmail) hoặc SĐT</label>
              <input id="adm-new-contact" name="contact" type="text" required placeholder="Nhập Gmail hoặc SĐT...">
            </div>
            <div class="auth-field">
              <label for="adm-new-pw">Mật khẩu</label>
              <div class="password-wrap">
                <input id="adm-new-pw" name="password" type="password" required minlength="6" placeholder="Ít nhất 6 ký tự...">
                <button type="button" class="pw-toggle-btn" data-toggle-pw aria-label="Hiện hoặc ẩn mật khẩu" aria-pressed="false">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                </button>
              </div>
            </div>
            <div class="auth-field">
              <label for="adm-new-role">Phân quyền</label>
              <select id="adm-new-role" name="role" class="admin-inline-select" style="width:100%;padding:9px 12px;">
                <option value="user">Thành viên</option>
                <option value="staff">NV Duyệt đơn</option>
                <option value="support">CSKH</option>
              </select>
            </div>
            <button type="submit" class="btn btn-primary" style="width:100%;">+ Tạo tài khoản</button>
          </form>
        `;
        document.getElementById('admin-modal-create-user-form')?.addEventListener('submit', (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          const username = String(fd.get('username') || '').trim();
          const contact = String(fd.get('contact') || '').trim();
          const password = String(fd.get('password') || '');
          const role = String(fd.get('role') || 'user');
          if (!/^[a-zA-Z0-9_.-]{3,24}$/.test(username)) {
            this.showToast('Tên đăng nhập 3–24 ký tự (chữ, số, _, ., -).');
            return;
          }
          if (password.length < 6) {
            this.showToast('Mật khẩu phải có ít nhất 6 ký tự.');
            return;
          }
          const list = this.loadUsers();
          if (list.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
            this.showToast('Tên đăng nhập này đã tồn tại.');
            return;
          }
          list.push({
            username,
            password,
            contact: contact || 'Chưa cập nhật',
            role,
            banned: false,
            cart: [],
            createdAt: new Date().toLocaleString('vi-VN'),
          });
          this.saveUsers(list);
          this.logAudit('Tạo tài khoản mới', `${username} (${role})`);
          this.showToast(`Đã tạo tài khoản ${username} thành công!`);
          modal?.classList.remove('open');
          this.drawerBackdrop?.classList.remove('open');
          modal?.setAttribute('aria-hidden', 'true');
          this.drawerBackdrop?.setAttribute('aria-hidden', 'true');
          this.renderAdminModal();
        });
      }
      modal?.classList.add('open');
      this.drawerBackdrop?.classList.add('open');
      modal?.setAttribute('aria-hidden', 'false');
      this.drawerBackdrop?.setAttribute('aria-hidden', 'false');
    }

    openAdminChangeUserPwModal(username) {
      const users = this.loadUsers();
      const target = users.find((u) => u.username === username);
      if (!target) return;
      if (!document.getElementById('drawer-backdrop')) {
        document.body.insertAdjacentHTML('beforeend', '<div id="drawer-backdrop" class="drawer-backdrop" aria-hidden="true"></div>');
        this.drawerBackdrop = document.getElementById('drawer-backdrop');
      }
      let modal = document.getElementById('admin-user-detail-modal');
      if (!modal) {
        this.openAdminUserDetailModal(username);
        modal = document.getElementById('admin-user-detail-modal');
      }
      const titleEl = document.getElementById('admin-user-modal-title');
      const bodyEl = document.getElementById('admin-user-modal-body');
      modal?.querySelector('.checkout-dialog')?.classList.remove('studio-word-dialog');
      if (titleEl) titleEl.textContent = `Đổi mật khẩu: ${username}`;
      if (bodyEl) {
        bodyEl.innerHTML = `
          <form id="admin-modal-change-pw-form" class="auth-form">
            <div style="font-size:0.85rem;color:var(--text-muted);">
              Mật khẩu cũ của <strong>${escapeHtml(username)}</strong> sẽ bị xóa bỏ hoàn toàn sau khi cập nhật.
            </div>
            <div class="auth-field">
              <label for="adm-chg-pw">Mật khẩu mới</label>
              <div class="password-wrap">
                <input id="adm-chg-pw" name="newPassword" type="password" required minlength="4" placeholder="Nhập mật khẩu mới...">
                <button type="button" class="pw-toggle-btn" data-toggle-pw aria-label="Hiện hoặc ẩn mật khẩu" aria-pressed="false">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                </button>
              </div>
            </div>
            <button type="submit" class="btn btn-primary" style="width:100%;">Lưu mật khẩu mới</button>
          </form>
        `;
        document.getElementById('admin-modal-change-pw-form')?.addEventListener('submit', (e) => {
          e.preventDefault();
          const newPassword = String(new FormData(e.target).get('newPassword') || '').trim();
          if (newPassword.length < 4) return;
          const list = this.loadUsers();
          const u = list.find((item) => item.username === username);
          if (!u) return;
          u.password = newPassword;
          this.saveUsers(list);
          if (this.currentUser && this.currentUser.username === username) {
            this.currentUser = u;
          }
          this.logAudit('Đổi mật khẩu tài khoản', username);
          this.showToast(`Đã đổi mật khẩu cho ${username}!`);
          modal?.classList.remove('open');
          this.drawerBackdrop?.classList.remove('open');
          modal?.setAttribute('aria-hidden', 'true');
          this.drawerBackdrop?.setAttribute('aria-hidden', 'true');
          this.renderAdminModal();
        });
      }
      modal?.classList.add('open');
      this.drawerBackdrop?.classList.add('open');
      modal?.setAttribute('aria-hidden', 'false');
      this.drawerBackdrop?.setAttribute('aria-hidden', 'false');
    }

    bindWordToolbar(rootEl, richBodyEl) {
      rootEl?.querySelectorAll('[data-word-cmd]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          richBodyEl?.focus();
          const cmd = btn.dataset.wordCmd;
          const val = btn.dataset.wordVal || null;
          try {
            document.execCommand(cmd, false, val);
          } catch {}
        });
      });
    }

    openAdminAddProductModal() {
      if (!document.getElementById('drawer-backdrop')) {
        document.body.insertAdjacentHTML('beforeend', '<div id="drawer-backdrop" class="drawer-backdrop" aria-hidden="true"></div>');
        this.drawerBackdrop = document.getElementById('drawer-backdrop');
      }
      let modal = document.getElementById('admin-user-detail-modal');
      if (!modal) {
        const firstUser = this.loadUsers()[0]?.username;
        if (firstUser) {
          this.openAdminUserDetailModal(firstUser);
          modal = document.getElementById('admin-user-detail-modal');
        }
      }
      const dialogEl = modal?.querySelector('.checkout-dialog');
      dialogEl?.classList.add('studio-word-dialog');
      const titleEl = document.getElementById('admin-user-modal-title');
      const bodyEl = document.getElementById('admin-user-modal-body');
      if (titleEl) titleEl.textContent = 'Thêm sản phẩm mới — Xem trước thẻ sản phẩm trực tiếp';
      const defaultImg = 'images/chuot-gaming-khong-day-logitech-g304-x-superlight-1_3a0b1fcf394e4061ad4f076af74ac53a_master-opt.webp';
      if (bodyEl) {
        bodyEl.innerHTML = `
          <form id="admin-add-product-form" class="studio-word-grid">
            <div class="word-editor-pane" style="padding:20px;align-items:center;justify-content:flex-start;background:var(--bg-page);">
              <div style="font-size:0.78rem;font-weight:700;color:var(--text-muted);margin-bottom:12px;text-transform:uppercase;letter-spacing:0.06em;">Xem trước hiển thị thẻ sản phẩm</div>
              <article class="product-card" style="width:100%;max-width:330px;margin:0 auto;">
                <div class="product-thumb">
                  <span id="np-prev-badge" class="product-badge">NEW DROP</span>
                  <span id="np-prev-sku" class="product-sku-tag">OS-NEW-01</span>
                  <img id="np-prev-img" src="${defaultImg}" alt="Xem trước sản phẩm" width="800" height="600">
                </div>
                <div class="product-body">
                  <div class="product-meta-row">
                    <span id="np-prev-cat" class="product-category">CHUỘT GAMING</span>
                    <span id="np-prev-stock" class="stock-status">Còn hàng</span>
                  </div>
                  <h3 class="product-title"><a href="#" onclick="return false;" id="np-prev-name">Oscal Phantom 8K Carbon</a></h3>
                  <div class="color-picker">
                    <button type="button" class="swatch-btn active" style="background:#111215" aria-pressed="true"></button>
                    <span id="np-prev-color" class="selected-color-label">Đen Obsidian</span>
                  </div>
                  <ul id="np-prev-specs" class="product-specs">
                    <li>PAW3950</li>
                    <li>8000Hz</li>
                    <li>49g</li>
                  </ul>
                  <p id="np-prev-desc" style="font-size:0.78rem;color:var(--text-muted);margin:0 0 6px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;"></p>
                  <p id="np-prev-perf" style="font-size:0.76rem;color:var(--pink);margin:0 0 8px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;"></p>
                  <div class="product-footer">
                    <div class="price-wrap">
                      <span id="np-prev-price" class="price-current">1.490.000₫</span>
                      <span id="np-prev-old-price" class="price-old">1.790.000₫</span>
                    </div>
                    <button type="button" class="add-cart-btn" onclick="return false;">Thêm vào giỏ</button>
                  </div>
                </div>
              </article>
            </div>

            <div class="word-side-panel auth-form" style="gap:10px;">
              <h4 style="margin:0 0 2px;font-size:0.92rem;font-weight:800;color:var(--pink);">Nội dung cần điền để thêm sản phẩm</h4>
              <div class="auth-field">
                <label for="np-name">Tên sản phẩm</label>
                <input id="np-name" name="name" type="text" required placeholder="VD: Oscal Phantom 8K Carbon">
              </div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                <div class="auth-field">
                  <label for="np-cat">Danh mục</label>
                  <select id="np-cat" name="category" class="admin-inline-select" style="width:100%;">
                    <option value="mouse">Chuột Gaming</option>
                    <option value="keyboard">Bàn phím cơ HE</option>
                    <option value="audio">Tai nghe &amp; Mic</option>
                    <option value="monitor">Màn hình OLED</option>
                    <option value="accessory">Phụ kiện &amp; Ghế</option>
                  </select>
                </div>
                <div class="auth-field">
                  <label for="np-color">Màu sắc</label>
                  <input id="np-color" name="color" type="text" value="Đen Obsidian" placeholder="VD: Đen / Hồng">
                </div>
              </div>
              <div style="display:grid;grid-template-columns:1fr 1fr 72px;gap:8px;">
                <div class="auth-field">
                  <label for="np-price">Giá bán (₫)</label>
                  <input id="np-price" name="price" type="number" min="0" step="1000" required value="1490000">
                </div>
                <div class="auth-field">
                  <label for="np-old-price">Giá gốc (₫)</label>
                  <input id="np-old-price" name="oldPrice" type="number" min="0" step="1000" value="1790000">
                </div>
                <div class="auth-field">
                  <label for="np-stock">Tồn</label>
                  <input id="np-stock" name="stock" type="number" min="0" value="15">
                </div>
              </div>
              <div class="auth-field">
                <label for="np-specs">Thông số nổi bật (cách nhau dấu phẩy)</label>
                <input id="np-specs" name="specs" type="text" value="PAW3950, 8000Hz, 49g" placeholder="PAW3950, 8000Hz, 49g">
              </div>
              <div class="auth-field">
                <label for="np-desc">Mô tả sản phẩm</label>
                <textarea id="np-desc" name="description" rows="2" class="admin-inline-input" placeholder="Thiết kế, chất liệu, cảm giác cầm/gõ..." style="width:100%;"></textarea>
              </div>
              <div class="auth-field">
                <label for="np-perf">Hiệu năng</label>
                <textarea id="np-perf" name="performance" rows="2" class="admin-inline-input" placeholder="Độ trễ, thời lượng pin, công nghệ..." style="width:100%;"></textarea>
              </div>
              <div class="auth-field">
                <label for="np-image">Hình ảnh sản phẩm (URL hoặc tải từ máy)</label>
                <input id="np-image" name="image" type="text" placeholder="https://... hoặc tải từ máy">
                <label class="admin-action-btn" style="cursor:pointer;display:inline-flex;align-items:center;gap:6px;margin-top:4px;width:fit-content;">
                  Chọn ảnh từ máy
                  <input id="np-image-file" type="file" accept="image/*" hidden>
                </label>
              </div>
              <div id="np-error" class="auth-error" hidden></div>
              <button type="submit" class="btn btn-primary" style="width:100%;">Xác nhận thêm sản phẩm &amp; New Drop</button>
            </div>
          </form>
        `;

        const syncProductPreview = () => {
          const name = document.getElementById('np-name')?.value.trim() || 'Oscal Phantom 8K Carbon';
          const cat = document.getElementById('np-cat')?.value || 'mouse';
          const color = document.getElementById('np-color')?.value.trim() || 'Đen Obsidian';
          const price = Number(document.getElementById('np-price')?.value || 0);
          const oldPrice = Number(document.getElementById('np-old-price')?.value || 0);
          const stock = Number(document.getElementById('np-stock')?.value || 0);
          const specs = (document.getElementById('np-specs')?.value || '').split(',').map((s) => s.trim()).filter(Boolean).slice(0, 3);
          const desc = document.getElementById('np-desc')?.value.trim() || '';
          const perf = document.getElementById('np-perf')?.value.trim() || '';
          const img = document.getElementById('np-image')?.value.trim() || defaultImg;

          const slugSku = name.toUpperCase().replace(/[^A-Z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 10) || 'NEW-01';
          document.getElementById('np-prev-sku').textContent = `OS-${slugSku}`;
          document.getElementById('np-prev-cat').textContent = this.getCategoryLabel(cat).toUpperCase();
          document.getElementById('np-prev-name').textContent = name;
          document.getElementById('np-prev-color').textContent = color;
          document.getElementById('np-prev-price').textContent = price > 0 ? formatVND(price) : '0₫';
          const oldEl = document.getElementById('np-prev-old-price');
          const badgeEl = document.getElementById('np-prev-badge');
          if (oldEl) {
            if (oldPrice > price && price > 0) {
              oldEl.textContent = formatVND(oldPrice);
              oldEl.hidden = false;
              const pct = Math.round(((oldPrice - price) / oldPrice) * 100);
              if (badgeEl) badgeEl.textContent = `-${pct}%`;
            } else {
              oldEl.hidden = true;
              if (badgeEl) badgeEl.textContent = 'NEW DROP';
            }
          }
          const stEl = document.getElementById('np-prev-stock');
          if (stEl) stEl.textContent = stock <= 0 ? 'Hết hàng' : stock <= 3 ? `Sắp hết (${stock})` : 'Còn hàng';
          document.getElementById('np-prev-specs').innerHTML = (specs.length ? specs : ['Chính hãng OSCAL']).map((s) => `<li>${escapeHtml(s)}</li>`).join('');
          document.getElementById('np-prev-desc').textContent = desc;
          document.getElementById('np-prev-perf').textContent = perf ? `⚡ ${perf}` : '';
          document.getElementById('np-prev-img').src = img;
        };

        ['np-name', 'np-cat', 'np-color', 'np-price', 'np-old-price', 'np-stock', 'np-specs', 'np-desc', 'np-perf', 'np-image'].forEach((id) => {
          document.getElementById(id)?.addEventListener('input', syncProductPreview);
          document.getElementById(id)?.addEventListener('change', syncProductPreview);
        });

        document.getElementById('np-image-file')?.addEventListener('change', (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => {
            const urlInp = document.getElementById('np-image');
            if (urlInp && typeof reader.result === 'string') {
              urlInp.value = reader.result;
              syncProductPreview();
              this.showToast('Đã tải ảnh sản phẩm lên form!');
            }
          };
          reader.readAsDataURL(file);
        });

        document.getElementById('admin-add-product-form')?.addEventListener('submit', (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          const name = String(fd.get('name') || '').trim();
          const category = String(fd.get('category') || 'mouse');
          const color = String(fd.get('color') || 'Đen Obsidian').trim() || 'Đen Obsidian';
          const price = Number(fd.get('price') || 0);
          const oldPrice = Number(fd.get('oldPrice') || 0);
          const stock = Number(fd.get('stock') || 15);
          const specsRaw = String(fd.get('specs') || '');
          const specs = specsRaw.split(',').map((s) => s.trim()).filter(Boolean);
          const description = String(fd.get('description') || '').trim();
          const performance = String(fd.get('performance') || '').trim();
          const image = String(fd.get('image') || '').trim() || defaultImg;
          const errEl = document.getElementById('np-error');
          if (!name || price <= 0) {
            if (errEl) {
              errEl.textContent = 'Vui lòng nhập tên sản phẩm và giá bán hợp lệ.';
              errEl.hidden = false;
            }
            return;
          }

          const slug = name
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '') || `sp-${Date.now()}`;
          const id = PRODUCTS[slug] ? `${slug}-${Date.now().toString().slice(-4)}` : slug;
          const sku = `OS-${id.toUpperCase().slice(0, 10)}`;

          const newProd = {
            id,
            sku,
            name,
            category,
            price,
            oldPrice,
            stock,
            defaultColor: color,
            specs: specs.length ? specs : ['Chính hãng OSCAL', 'Bảo hành 24 tháng'],
            description,
            performance,
            image,
            createdAt: new Date().toLocaleString('vi-VN'),
          };

          const list = this.loadCustomProducts();
          list.unshift(newProd);
          this.saveCustomProducts(list);

          const order = this.loadProductOrder();
          if (order.length) {
            order.push(id);
            this.saveProductOrder(order);
          }

          this.applyProductOverrides();
          this.logAudit('Thêm sản phẩm mới', `${name} (${formatVND(price)})`);
          this.showToast(`Đã thêm "${name}" vào Danh sách sản phẩm & New Drop!`);
          dialogEl?.classList.remove('studio-word-dialog');
          modal?.classList.remove('open');
          this.drawerBackdrop?.classList.remove('open');
          modal?.setAttribute('aria-hidden', 'true');
          this.drawerBackdrop?.setAttribute('aria-hidden', 'true');
          this.renderAdminModal();
        });
      }
      modal?.classList.add('open');
      this.drawerBackdrop?.classList.add('open');
      modal?.setAttribute('aria-hidden', 'false');
      this.drawerBackdrop?.setAttribute('aria-hidden', 'false');
    }

    openArticleListPickerModal(productId, mode = 'view') {
      const prod = PRODUCTS[productId];
      if (!prod) return;
      const list = this.getProductArticlesList(productId);
      document.getElementById('admin-article-list-modal')?.remove();
      document.body.insertAdjacentHTML(
        'beforeend',
        `
        <div id="admin-article-list-modal" class="checkout-modal open" role="dialog" aria-modal="true" aria-labelledby="admin-art-list-title" aria-hidden="false" style="z-index:99999;background:rgba(5,6,10,0.72);">
          <div class="checkout-dialog" style="max-width:760px;width:94vw;max-height:86vh;overflow-y:auto;">
            <div class="checkout-header">
              <h2 id="admin-art-list-title">${mode === 'view' ? 'Chọn bài viết để xem' : 'Chọn bài viết để sửa'} — ${escapeHtml(prod.name)} (${list.length} bài)</h2>
              <button type="button" id="close-art-list-modal" aria-label="Đóng" style="font-size:1.5rem;line-height:1;">&times;</button>
            </div>
            <div style="display:grid;gap:10px;margin-bottom:14px;">
              ${list
                .map(
                  (art, idx) => `
                  <div style="border:1.5px solid #f0d7e3;border-radius:12px;padding:12px 14px;background:#fff7fa;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
                    <div style="min-width:0;flex:1;">
                      <div style="font-size:0.72rem;font-weight:800;color:#db2777;text-transform:uppercase;">Bài viết #${idx + 1} • ${escapeHtml(art.updatedAt || 'Mới')} • ${escapeHtml(art.author || 'OSCAL Lab')}</div>
                      <div style="font-weight:800;font-size:0.96rem;color:#29151e;margin-top:2px;">${escapeHtml(art.h1 || prod.name)}</div>
                    </div>
                    <div style="display:flex;gap:8px;">
                      <a href="${this.getArticleLiveUrl(productId, idx)}" target="_blank" rel="noopener" class="btn btn-secondary" style="padding:7px 12px;font-size:0.82rem;">Xem trên dothuhien.id.vn</a>
                      ${
                        mode === 'edit'
                          ? `<button type="button" class="btn btn-primary" style="padding:7px 12px;font-size:0.82rem;" data-edit-art-idx="${idx}">Sửa bài này</button>`
                          : ''
                      }
                    </div>
                  </div>
                `
                )
                .join('')}
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
              ${
                mode === 'edit'
                  ? `<button type="button" id="art-list-add-new-btn" class="btn btn-primary">+ Viết thêm bài mới cho SP này</button>`
                  : '<span></span>'
              }
              <button type="button" id="art-list-close-btn" class="btn btn-secondary">Đóng</button>
            </div>
          </div>
        </div>
        `
      );
      const modal = document.getElementById('admin-article-list-modal');
      const closeM = () => modal?.remove();
      document.getElementById('close-art-list-modal')?.addEventListener('click', closeM);
      document.getElementById('art-list-close-btn')?.addEventListener('click', closeM);
      modal?.addEventListener('click', (e) => { if (e.target === modal) closeM(); });
      modal?.querySelectorAll('[data-edit-art-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.editArtIdx || 0);
          closeM();
          this.openAdminArticleEditorModal(productId, false, idx);
        });
      });
      document.getElementById('art-list-add-new-btn')?.addEventListener('click', () => {
        closeM();
        this.openAdminArticleEditorModal(productId, true, -1);
      });
    }

    openAdminArticleEditorModal(productId, allowSelectProduct = false, articleIdx = 0) {
      const allProds = Object.values(PRODUCTS);
      const prod = PRODUCTS[productId] || allProds[0];
      if (!prod) return;
      productId = prod.id;
      if (!document.getElementById('drawer-backdrop')) {
        document.body.insertAdjacentHTML('beforeend', '<div id="drawer-backdrop" class="drawer-backdrop" aria-hidden="true"></div>');
        this.drawerBackdrop = document.getElementById('drawer-backdrop');
      }
      let modal = document.getElementById('admin-user-detail-modal');
      if (!modal) {
        const firstUser = this.loadUsers()[0]?.username;
        if (firstUser) {
          this.openAdminUserDetailModal(firstUser);
          modal = document.getElementById('admin-user-detail-modal');
        }
      }
      const dialogEl = modal?.querySelector('.checkout-dialog');
      dialogEl?.classList.add('studio-word-dialog');
      const articles = this.loadCustomArticles();
      const artList = this.getProductArticlesList(productId);
      const isNewExtra = articleIdx === -1;
      const existing = isNewExtra ? {} : (artList[articleIdx] || articles[productId] || {});
      const catLabel = this.getCategoryLabel(prod.category);
      const h1Val = existing.h1 || `Trải nghiệm thực tế ${prod.name}: Thiết kế, thông số & hiệu năng nổi bật`;
      const summaryVal = existing.summary || prod.description || `${prod.name} (giá ${formatVND(prod.price)}) là mẫu thiết bị chính hãng tại OSCAL GEAR, tối ưu cho thi đấu và sử dụng hàng ngày.`;
      const heroImgVal = existing.heroImage || prod.image;
      const default6SectionsHtml = existing.htmlBody || `
        <h2>1. Nhìn bên ngoài: Thiết kế &amp; Chất lượng hoàn thiện</h2>
        <p>${escapeHtml(prod.description || `${prod.name} sở hữu thiết kế tối giản, chắc chắn và tỉ mỉ trong từng đường nét hoàn thiện.`)}</p>
        <h2>2. Cảm giác sử dụng thực tế hàng ngày</h2>
        <ul>
          <li><strong>Phản hồi chính xác:</strong> ${escapeHtml(prod.performance || 'Độ trễ cực thấp, thao tác mượt mà trong thời gian dài.')}</li>
          <li><strong>Hoàn thiện bền bỉ:</strong> Vật liệu cao cấp chống bám mồ hôi và dễ vệ sinh.</li>
          <li><strong>Kết nối ổn định:</strong> Cắm là chạy, tương thích hoàn hảo Windows, macOS và Console.</li>
        </ul>
        <h2>3. Điểm đáng tiền nhất trên ${escapeHtml(prod.name)}</h2>
        <p>Sự cân bằng tuyệt vời giữa hiệu năng thi đấu chuyên nghiệp và mức giá hợp lý trong phân khúc.</p>
        <h2>4. Mẹo sử dụng &amp; Phối góc máy gọn đẹp</h2>
        <p>Kết hợp cùng các phụ kiện đồng bộ tông màu tại OSCAL GEAR để đạt thẩm mỹ tối đa cho bàn làm việc và góc gaming.</p>
        <h2>5. Tóm tắt nhanh &amp; So sánh lựa chọn</h2>
        <div class="table-wrap">
          <table class="spec-table">
            <thead><tr><th>Tiêu chí</th><th>${escapeHtml(prod.name)}</th><th>Phù hợp với ai?</th></tr></thead>
            <tbody>
              <tr><td>Màu sắc &amp; Kiểu dáng</td><td>${escapeHtml(prod.defaultColor || 'Đen / Hồng Pastel')}</td><td>Người thích sự gọn gàng, thẩm mỹ cao</td></tr>
              <tr><td>Thông số nổi bật</td><td>${escapeHtml((prod.specs || []).join(', ') || 'Chuẩn OSCAL Lab')}</td><td>Chơi game &amp; làm việc cường độ cao</td></tr>
              <tr><td>Bảo hành</td><td>24 tháng, 1 đổi 1 (30 ngày)</td><td>An tâm sử dụng lâu dài</td></tr>
            </tbody>
          </table>
        </div>
        <h2>6. Giải đáp thắc mắc thường gặp (FAQ)</h2>
        <div class="article-faq">
          <details class="faq-item" open><summary>${escapeHtml(prod.name)} có dễ sử dụng cho người mới không?</summary><p>Hoàn toàn dễ dùng, chỉ cần kết nối với máy tính là nhận diện ngay không cần cài đặt phức tạp.</p></details>
          <details class="faq-item"><summary>Sản phẩm được bảo hành như thế nào?</summary><p>Bảo hành chính hãng 24 tháng theo Serial điện tử và 1 đổi 1 trong 30 ngày đầu nếu có lỗi phần cứng.</p></details>
        </div>
      `;

      const titleEl = document.getElementById('admin-user-modal-title');
      const bodyEl = document.getElementById('admin-user-modal-body');
      if (titleEl) titleEl.textContent = allowSelectProduct ? 'Thêm bài báo cáo chuẩn 6 phần' : `Soạn bài viết 6 phần: ${prod.name}`;
      if (bodyEl) {
        bodyEl.innerHTML = `
          <form id="admin-article-editor-form" class="studio-word-grid">
            <div class="word-editor-pane">
              <div class="word-toolbar">
                <button type="button" class="word-tool-btn" data-word-cmd="formatBlock" data-word-val="H2">Tiêu đề H2</button>
                <button type="button" class="word-tool-btn" data-word-cmd="formatBlock" data-word-val="P">Đoạn văn</button>
                <button type="button" class="word-tool-btn" data-word-cmd="bold"><strong>B</strong> In đậm</button>
                <button type="button" class="word-tool-btn" data-word-cmd="italic"><em>I</em> In nghiêng</button>
                <button type="button" class="word-tool-btn" data-word-cmd="insertUnorderedList">&bull; Danh sách</button>
                <span style="margin-left:auto;font-size:0.74rem;color:var(--text-muted);align-self:center;">Lướt lên/xuống &amp; bấm thẳng vào chữ để sửa như Word</span>
              </div>
              <div class="word-doc-canvas">
                <header class="article-header" style="margin-bottom:14px;">
                  <span class="news-cat">${escapeHtml(catLabel)}</span>
                  <h1 id="art-prev-h1" style="margin-top:8px;">${escapeHtml(h1Val)}</h1>
                  <div class="article-byline">
                    <span>Tác giả: <strong id="art-prev-author">${escapeHtml(existing.author || 'OSCAL Lab')}</strong></span>
                    <span>SKU: ${escapeHtml(prod.sku || prod.id)} &bull; Giá: ${formatVND(prod.price)}</span>
                  </div>
                </header>
                <figure class="article-hero-img" style="margin-bottom:14px;">
                  <img id="art-prev-hero" src="${escapeHtml(heroImgVal)}" alt="${escapeHtml(prod.name)}" style="max-height:260px;object-fit:contain;background:#0b0d12;width:100%;">
                </figure>
                <div class="article-callout" style="margin-bottom:14px;">
                  <strong>Tóm tắt nhanh:</strong> <span id="art-prev-summary">${escapeHtml(summaryVal)}</span>
                </div>
                <div id="art-word-body" class="word-rich-body article-prose" contenteditable="true" spellcheck="false">${default6SectionsHtml}</div>
              </div>
            </div>

            <div class="word-side-panel auth-form" style="gap:10px;">
              <h4 style="margin:0 0 2px;font-size:0.92rem;font-weight:800;color:var(--pink);">Ô điền phông mẫu bài viết</h4>
              ${
                allowSelectProduct
                  ? `<div class="auth-field">
                      <label>Sản phẩm gắn bài báo cáo</label>
                      <input type="hidden" id="art-prod-id-hidden" name="targetProductId" value="${escapeHtml(productId)}">
                      <div style="border:1px solid #f0d7e3;border-radius:10px;padding:10px;background:#fff7fa;display:flex;align-items:center;gap:10px;">
                        <img src="${escapeHtml(prod.image || '')}" alt="${escapeHtml(prod.name)}" style="width:42px;height:42px;object-fit:contain;border-radius:8px;background:#fff;border:1px solid #f3dce6;padding:2px;flex-shrink:0;">
                        <div style="min-width:0;flex:1;">
                          <div style="font-size:0.7rem;font-weight:800;color:#db2777;">${escapeHtml(prod.sku || prod.id)}</div>
                          <div style="font-weight:800;font-size:0.86rem;color:#29151e;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(prod.name)}</div>
                        </div>
                        <button type="button" id="art-pick-prod-btn" class="btn btn-secondary" style="padding:6px 10px;font-size:0.78rem;white-space:nowrap;">Chọn sản phẩm</button>
                      </div>
                      <label style="display:flex;align-items:center;gap:6px;font-size:0.78rem;font-weight:600;color:#58434c;margin-top:6px;cursor:pointer;">
                        <input type="checkbox" id="art-append-extra" name="appendExtra" ${isNewExtra || Boolean(articles[productId]) ? 'checked' : ''} style="width:15px;height:15px;accent-color:#db2777;">
                        <span>Lưu thành bài viết mới (giữ các bài cũ của sản phẩm)</span>
                      </label>
                    </div>`
                  : `<input type="hidden" name="targetProductId" value="${escapeHtml(productId)}">`
              }
              <div class="auth-field">
                <label for="art-h1">Tiêu đề chính bài viết (H1)</label>
                <input id="art-h1" name="h1" type="text" required value="${escapeHtml(h1Val)}">
              </div>
              <div class="auth-field">
                <label for="art-summary">Tóm tắt nhanh đầu bài</label>
                <textarea id="art-summary" name="summary" rows="3" class="admin-inline-input" style="width:100%;">${escapeHtml(summaryVal)}</textarea>
              </div>
              <div class="auth-field">
                <label for="art-author">Tác giả</label>
                <input id="art-author" name="author" type="text" value="${escapeHtml(existing.author || 'OSCAL Lab')}">
              </div>
              <div class="auth-field">
                <label for="art-hero-img">1 Hình ảnh lớn đầu bài</label>
                <input id="art-hero-img" name="heroImage" type="text" value="${escapeHtml(heroImgVal)}">
                <label class="admin-action-btn" style="cursor:pointer;display:inline-flex;align-items:center;gap:6px;margin-top:4px;width:fit-content;">
                  Tải ảnh đầu bài
                  <input id="art-hero-file" type="file" accept="image/*" hidden>
                </label>
              </div>
              <button type="submit" class="btn btn-primary" style="width:100%;">Lưu bài viết 6 phần &amp; Mở xem</button>
              <a href="${this.getArticleLiveUrl(productId, isNewExtra ? 0 : articleIdx)}" target="_blank" rel="noopener" class="btn btn-secondary" style="width:100%;text-align:center;">Mở trang bài viết trên dothuhien.id.vn &rarr;</a>
            </div>
          </form>
        `;

        this.bindWordToolbar(bodyEl, document.getElementById('art-word-body'));

        document.getElementById('art-h1')?.addEventListener('input', (e) => {
          const el = document.getElementById('art-prev-h1');
          if (el) el.textContent = e.target.value;
        });
        document.getElementById('art-summary')?.addEventListener('input', (e) => {
          const el = document.getElementById('art-prev-summary');
          if (el) el.textContent = e.target.value;
        });
        document.getElementById('art-author')?.addEventListener('input', (e) => {
          const el = document.getElementById('art-prev-author');
          if (el) el.textContent = e.target.value || 'OSCAL Lab';
        });
        document.getElementById('art-hero-img')?.addEventListener('input', (e) => {
          const el = document.getElementById('art-prev-hero');
          if (el && e.target.value.trim()) el.src = e.target.value.trim();
        });

        document.getElementById('art-pick-prod-btn')?.addEventListener('click', () => {
          document.getElementById('admin-article-prod-picker-modal')?.remove();
          document.body.insertAdjacentHTML(
            'beforeend',
            `
            <div id="admin-article-prod-picker-modal" class="checkout-modal open" role="dialog" aria-modal="true" aria-labelledby="art-picker-title" aria-hidden="false" style="z-index:100001;background:rgba(5,6,10,0.72);">
              <div class="checkout-dialog" style="max-width:980px;width:95vw;max-height:88vh;overflow-y:auto;">
                <div class="checkout-header">
                  <h2 id="art-picker-title">Chọn sản phẩm gắn bài báo cáo (${allProds.length} sản phẩm)</h2>
                  <button type="button" id="close-art-prod-picker" aria-label="Đóng" style="font-size:1.5rem;line-height:1;">&times;</button>
                </div>
                <div class="admin-newdrop-grid">
                  ${allProds
                    .map((p) => {
                      const imgSrc = `${this.assetPrefix}${p.image || ''}`.replace(/^(\.\.\/)+data:/, 'data:');
                      const pCatLabel = CATEGORY_LABELS[p.category] || p.category || 'OSCAL GEAR';
                      return `
                        <div style="border:1.5px solid ${p.id === productId ? '#db2777' : '#f0d7e3'};border-radius:14px;padding:14px;background:#fff;display:flex;flex-direction:column;gap:10px;box-shadow:0 4px 14px rgba(124,75,100,0.05);">
                          <div style="display:grid;grid-template-columns:112px minmax(0,1fr);gap:12px;align-items:center;">
                            <div style="background:#fff7fa;border:1px solid #f3dce6;border-radius:10px;padding:8px;display:flex;align-items:center;justify-content:center;height:96px;">
                              <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(p.name)}" style="max-width:100%;max-height:80px;object-fit:contain;">
                            </div>
                            <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;">
                              <div style="background:#fff7fa;border:1px solid #f3dce6;border-radius:8px;padding:6px 8px;">
                                <div style="font-size:0.65rem;font-weight:700;color:#8a6b78;text-transform:uppercase;">Mã SKU</div>
                                <div style="font-size:0.78rem;font-weight:800;color:#29151e;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(p.sku || p.id)}</div>
                              </div>
                              <div style="background:#fff7fa;border:1px solid #f3dce6;border-radius:8px;padding:6px 8px;">
                                <div style="font-size:0.65rem;font-weight:700;color:#8a6b78;text-transform:uppercase;">Giá bán</div>
                                <div style="font-size:0.82rem;font-weight:800;color:#db2777;">${formatVND(p.price || 0)}</div>
                              </div>
                              <div style="background:#fff7fa;border:1px solid #f3dce6;border-radius:8px;padding:6px 8px;">
                                <div style="font-size:0.65rem;font-weight:700;color:#8a6b78;text-transform:uppercase;">Danh mục</div>
                                <div style="font-size:0.76rem;font-weight:800;color:#29151e;">${escapeHtml(pCatLabel)}</div>
                              </div>
                              <div style="background:#fff7fa;border:1px solid #f3dce6;border-radius:8px;padding:6px 8px;">
                                <div style="font-size:0.65rem;font-weight:700;color:#8a6b78;text-transform:uppercase;">Bài viết</div>
                                <div style="font-size:0.76rem;font-weight:800;color:#059669;">${this.getProductArticlesList(p.id).length} bài</div>
                              </div>
                            </div>
                          </div>
                          <div>
                            <div style="font-weight:800;font-size:1rem;color:#29151e;">${escapeHtml(p.name)}</div>
                          </div>
                          <button type="button" class="btn btn-primary" style="width:100%;padding:9px 12px;font-size:0.85rem;margin-top:auto;" data-pick-art-prod="${escapeHtml(p.id)}">Chọn sản phẩm này</button>
                        </div>
                      `;
                    })
                    .join('')}
                </div>
              </div>
            </div>
            `
          );
          const pmodal = document.getElementById('admin-article-prod-picker-modal');
          const closePm = () => pmodal?.remove();
          document.getElementById('close-art-prod-picker')?.addEventListener('click', closePm);
          pmodal?.addEventListener('click', (e) => { if (e.target === pmodal) closePm(); });
          pmodal?.querySelectorAll('[data-pick-art-prod]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const pid = btn.dataset.pickArtProd;
              closePm();
              if (pid) this.openAdminArticleEditorModal(pid, true, -1);
            });
          });
        });

        document.getElementById('art-hero-file')?.addEventListener('change', (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => {
            const inp = document.getElementById('art-hero-img');
            const prev = document.getElementById('art-prev-hero');
            if (inp && typeof reader.result === 'string') {
              inp.value = reader.result;
              if (prev) prev.src = reader.result;
              this.showToast('Đã tải ảnh bài viết!');
            }
          };
          reader.readAsDataURL(file);
        });

        document.getElementById('admin-article-editor-form')?.addEventListener('submit', (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          const targetId = String(fd.get('targetProductId') || productId);
          const targetProd = PRODUCTS[targetId] || prod;
          const map = this.loadCustomArticles();
          const newArticleData = {
            productId: targetId,
            categoryLabel: this.getCategoryLabel(targetProd.category),
            h1: String(fd.get('h1') || '').trim(),
            summary: String(fd.get('summary') || '').trim(),
            heroImage: String(fd.get('heroImage') || '').trim() || targetProd.image,
            htmlBody: document.getElementById('art-word-body')?.innerHTML || '',
            updatedAt: new Date().toLocaleDateString('vi-VN'),
            author: String(fd.get('author') || 'OSCAL Lab').trim() || 'OSCAL Lab',
          };
          const appendExtra = Boolean(fd.get('appendExtra'));
          let savedIdx = 0;
          if ((isNewExtra || appendExtra) && map[targetId]) {
            const extraList = Array.isArray(map[targetId].extraList) ? map[targetId].extraList.slice() : [];
            extraList.push(newArticleData);
            map[targetId].extraList = extraList;
            savedIdx = extraList.length;
          } else if (articleIdx > 0 && map[targetId] && Array.isArray(map[targetId].extraList) && map[targetId].extraList[articleIdx - 1]) {
            map[targetId].extraList[articleIdx - 1] = newArticleData;
            savedIdx = articleIdx;
          } else {
            const existingExtra = map[targetId]?.extraList;
            map[targetId] = existingExtra ? { ...newArticleData, extraList: existingExtra } : newArticleData;
            savedIdx = 0;
          }
          this.saveCustomArticles(map);
          this.applyProductOverrides();
          this.logAudit('Lưu bài viết sản phẩm', targetProd.name);
          this.showToast(`Đã thêm & lưu bài viết 6 phần cho "${targetProd.name}"!`);
          this.renderAdminModal();
          setTimeout(() => {
            window.open(this.getArticleLiveUrl(targetId, savedIdx), '_blank', 'noopener');
          }, 500);
        });
      }
      modal?.classList.add('open');
      this.drawerBackdrop?.classList.add('open');
      modal?.setAttribute('aria-hidden', 'false');
      this.drawerBackdrop?.setAttribute('aria-hidden', 'false');
    }

    loadTeamChat() {
      try {
        const raw = localStorage.getItem(TEAM_CHAT_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    }

    saveTeamChat(list) {
      try {
        localStorage.setItem(TEAM_CHAT_STORAGE_KEY, JSON.stringify((list || []).slice(-100)));
        if (!this._isCloudPulling) this.scheduleStoreDataSync('merge');
      } catch {}
    }

    postTeamChatMessage(sender, roleLabel, text, isOwner = false) {
      const list = this.loadTeamChat();
      list.push({
        id: `msg-${Date.now()}`,
        sender,
        roleLabel,
        text,
        isOwner,
        at: new Date().toLocaleString('vi-VN'),
      });
      this.saveTeamChat(list);
    }

    openPayrollSummaryModal() {
      const users = this.loadUsers();
      const shifts = this.loadAttendance();
      const now = new Date();
      const monthStr = `${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`;
      const baseRate = 100000;
      const otRate = 150000;
      const latePenaltyPerMin = 2000;

      const employees = users
        .map((u, idx) => ({ ...u, _code: `TK${String(idx + 1).padStart(3, '0')}` }))
        .filter((u) => u.role === 'staff' || u.role === 'support');

      if (!document.getElementById('drawer-backdrop')) {
        document.body.insertAdjacentHTML('beforeend', '<div id="drawer-backdrop" class="drawer-backdrop" aria-hidden="true"></div>');
        this.drawerBackdrop = document.getElementById('drawer-backdrop');
      }
      let modal = document.getElementById('admin-user-detail-modal');
      if (!modal) {
        const firstUser = users[0]?.username;
        if (firstUser) {
          this.openAdminUserDetailModal(firstUser);
          modal = document.getElementById('admin-user-detail-modal');
        }
      }
      const dialogEl = modal?.querySelector('.checkout-dialog');
      dialogEl?.classList.add('studio-word-dialog', 'payroll-wide-dialog');
      const titleEl = document.getElementById('admin-user-modal-title');
      const bodyEl = document.getElementById('admin-user-modal-body');
      if (titleEl) titleEl.textContent = `Bảng Chốt Công & Tổng Lương Tháng ${monthStr}`;
      if (bodyEl) {
        const bonusMap = this.loadBonusHours();
        let grandTotal = 0;
        const empPayMap = {};
        const rowsHtml =
          employees.length === 0
            ? '<tr><td colspan="9" style="text-align:center;padding:18px;color:var(--text-muted);">Chưa có nhân viên phân quyền nào.</td></tr>'
            : employees
                .map((emp) => {
                  const empShifts = shifts.filter((s) => s.username === emp.username);
                  const active = empShifts.find((s) => !s.checkOutMs);
                  let totalHours = 0;
                  let otHours = 0;
                  let lateInCount = 0;
                  let lateOutCount = 0;
                  let lateMins = 0;
                  empShifts.forEach((s) => {
                    if (s.isOffShift) return;
                    const h = s.checkOutMs
                      ? Number(s.durationHours || 0)
                      : Number(((Date.now() - s.checkInMs) / 3600000).toFixed(2));
                    totalHours += h;
                    if (h > 8) otHours += h - 8;
                    if (s.lateIn && Number(s.lateInMinutes || 0) >= 30) {
                      lateInCount += 1;
                      lateMins += Number(s.lateInMinutes || 0);
                    }
                    if (s.lateOut && Number(s.lateOutMinutes || 0) >= 30) {
                      lateOutCount += 1;
                      lateMins += Number(s.lateOutMinutes || 0);
                    }
                  });
                  const bonusH = Math.max(0, Number(bonusMap[emp.username] || 0));
                  totalHours = Number((totalHours + bonusH).toFixed(2));
                  otHours = Number(otHours.toFixed(2));
                  const regHours = Math.max(0, Number((totalHours - otHours).toFixed(2)));
                  const otPay = Math.round(otHours * otRate);
                  const penalty = lateMins * latePenaltyPerMin;
                  const totalPay = Math.max(0, Math.round(regHours * baseRate + otPay - penalty));
                  empPayMap[emp.username] = totalPay;
                  grandTotal += totalPay;
                  return `
                    <tr>
                      <td><strong style="color:var(--pink);">${escapeHtml(emp._code)}</strong></td>
                      <td><strong>👤 ${escapeHtml(emp.username)}</strong></td>
                      <td><span class="admin-badge">${emp.role === 'staff' ? 'NV Duyệt đơn & Mã giảm' : 'Nhân viên CSKH'}</span></td>
                      <td>${escapeHtml(emp.createdAt || 'Chưa rõ')}</td>
                      <td>${active ? '<span class="admin-badge success">Đang hoạt động</span>' : '<span class="admin-badge" style="opacity:0.75;">Ngoại tuyến</span>'}</td>
                      <td><strong>${empShifts.length} lần</strong></td>
                      <td><strong>${totalHours} giờ</strong>${bonusH > 0 ? `<div style="font-size:0.74rem;color:var(--status-green);font-weight:700;">(+${bonusH}h thêm)</div>` : ''}</td>
                      <td>Trễ vào: ${lateInCount} / Về trễ: ${lateOutCount}<div style="font-size:0.74rem;color:var(--status-danger);">${lateMins ? `-${formatVND(penalty)}` : '0₫'}</div></td>
                      <td><strong style="color:var(--pink);">${formatVND(totalPay)}</strong></td>
                    </tr>
                  `;
                })
                .join('');

        bodyEl.innerHTML = `
          <div style="display:grid;gap:12px;min-width:0;max-width:100%;">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
              <span style="font-size:0.86rem;color:var(--text-body);">Đơn vị: <strong>CÔNG TY TNHH CÔNG NGHỆ OSCAL GEAR VIỆT NAM</strong> (MST: 3603891904)</span>
              <span class="admin-badge success">Tổng quỹ lương tháng ${monthStr}: ${formatVND(grandTotal)}</span>
            </div>
            <div class="admin-table-wrap" style="max-width:100%;overflow-x:auto;">
              <table class="admin-data-table">
                <thead>
                  <tr>
                    <th>Mã NV</th>
                    <th>Họ tên / Tài khoản</th>
                    <th>Chức vụ phân quyền</th>
                    <th>Ngày vào làm</th>
                    <th>Trạng thái</th>
                    <th>Số lần chấm công</th>
                    <th>Tổng giờ làm</th>
                    <th>Đi trễ / Checkout trễ</th>
                    <th>Tổng lương tháng ${monthStr}</th>
                  </tr>
                </thead>
                <tbody>${rowsHtml}</tbody>
              </table>
            </div>
            <div style="display:flex;justify-content:flex-end;gap:10px;flex-wrap:wrap;">
              <button type="button" id="payroll-add-hours-btn" class="btn btn-secondary" ${employees.length ? '' : 'disabled'}>+ Thêm giờ</button>
              <button type="button" id="payroll-print-btn" class="btn btn-secondary">In bảng chốt công</button>
              <button type="button" id="payroll-confirm-close-btn" class="btn btn-primary">Xác nhận đã chốt công tháng ${monthStr}</button>
            </div>
          </div>
        `;
        const openBonusHoursModal = () => {
          document.getElementById('payroll-bonus-modal')?.remove();
          document.body.insertAdjacentHTML(
            'beforeend',
            `
            <div id="payroll-bonus-modal" class="checkout-modal open" role="dialog" aria-modal="true" aria-labelledby="payroll-bonus-modal-title" aria-hidden="false" style="z-index:99999;background:rgba(5,6,10,0.72);backdrop-filter:blur(4px);">
              <div class="checkout-dialog" style="max-width:480px;width:94vw;">
                <div class="drawer-header">
                  <h2 id="payroll-bonus-modal-title" style="font-size:1.05rem;font-weight:800;color:var(--pink);">Thêm giờ làm cho nhân viên</h2>
                  <button type="button" id="payroll-bonus-close-btn" aria-label="Đóng bảng thêm giờ" style="font-size:1.5rem;line-height:1;">&times;</button>
                </div>
                <form id="payroll-bonus-form" class="drawer-body" style="display:grid;gap:14px;">
                  <div>
                    <label for="payroll-bonus-user" style="display:block;font-size:0.84rem;font-weight:700;margin-bottom:6px;color:var(--text-main);">Chọn tài khoản nhân viên</label>
                    <select id="payroll-bonus-user" class="admin-inline-select" style="width:100%;" required>
                      ${employees
                        .map((e) => `<option value="${escapeHtml(e.username)}">${escapeHtml(e._code)} — ${escapeHtml(e.username)}</option>`)
                        .join('')}
                    </select>
                  </div>
                  <div>
                    <label for="payroll-bonus-hours" style="display:block;font-size:0.84rem;font-weight:700;margin-bottom:6px;color:var(--text-main);">Số giờ làm thêm (100.000₫ / giờ)</label>
                    <input id="payroll-bonus-hours" type="number" step="0.5" min="0.5" max="200" class="admin-inline-input" placeholder="Nhập số giờ thêm (vd: 2.5)..." style="width:100%;" required>
                  </div>
                  <div id="payroll-bonus-preview" style="padding:12px 14px;border-radius:10px;border:1px solid var(--border-strong);background:var(--bg-elevated);display:grid;gap:6px;font-size:0.86rem;color:var(--text-body);"></div>
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-top:4px;">
                    <button type="button" id="payroll-bonus-reset-btn" class="admin-action-btn danger">Đặt lại (0h)</button>
                    <button type="submit" class="btn btn-primary">Cộng vào bảng lương</button>
                  </div>
                </form>
              </div>
            </div>
          `
          );
          const bonusModalEl = document.getElementById('payroll-bonus-modal');
          const bonusUserEl = document.getElementById('payroll-bonus-user');
          const bonusHoursEl = document.getElementById('payroll-bonus-hours');
          const bonusPreviewEl = document.getElementById('payroll-bonus-preview');
          const closeBonusModal = () => bonusModalEl?.remove();
          const updateBonusPreview = () => {
            if (!bonusPreviewEl) return;
            const uname = bonusUserEl?.value || '';
            const hrs = Math.max(0, Number(bonusHoursEl?.value || 0));
            const curPay = Number(empPayMap[uname] || 0);
            const addPay = Math.round(hrs * baseRate);
            const newPay = curPay + addPay;
            bonusPreviewEl.innerHTML = `
              <div style="display:flex;justify-content:space-between;"><span>Lương hiện tại:</span><strong>${formatVND(curPay)}</strong></div>
              <div style="display:flex;justify-content:space-between;"><span>Tiền cộng thêm (+${hrs}h):</span><strong style="color:var(--status-green);">+${formatVND(addPay)}</strong></div>
              <div style="display:flex;justify-content:space-between;border-top:1px solid var(--border-subtle);padding-top:6px;"><span>Tổng lương sau khi cộng:</span><strong style="color:var(--pink);font-size:0.98rem;">${formatVND(newPay)}</strong></div>
            `;
          };
          updateBonusPreview();
          bonusHoursEl?.focus();
          document.getElementById('payroll-bonus-close-btn')?.addEventListener('click', closeBonusModal);
          bonusModalEl?.addEventListener('click', (ev) => {
            if (ev.target === bonusModalEl) closeBonusModal();
          });
          bonusUserEl?.addEventListener('change', updateBonusPreview);
          bonusHoursEl?.addEventListener('input', updateBonusPreview);
          document.getElementById('payroll-bonus-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const uname = bonusUserEl?.value || '';
            const hrs = Number(bonusHoursEl?.value || 0);
            if (!uname || !(hrs > 0)) return;
            const map = this.loadBonusHours();
            map[uname] = Number((Number(map[uname] || 0) + hrs).toFixed(2));
            this.saveBonusHours(map);
            const addMoney = Math.round(hrs * baseRate);
            this.logAudit('Thêm giờ chốt công', `${uname}: +${hrs} giờ (+${formatVND(addMoney)})`);
            this.showToast(`Đã cộng +${hrs} giờ (+${formatVND(addMoney)}) cho ${uname}!`);
            closeBonusModal();
            if (this.adminTab === 'payroll') this.renderAdminPage();
            this.openPayrollSummaryModal();
          });
          document.getElementById('payroll-bonus-reset-btn')?.addEventListener('click', () => {
            const uname = bonusUserEl?.value || '';
            if (!uname) return;
            const map = this.loadBonusHours();
            delete map[uname];
            this.saveBonusHours(map);
            this.logAudit('Đặt lại giờ thêm', `${uname}: về 0 giờ`);
            this.showToast(`Đã đặt lại giờ thêm của ${uname} về 0h.`);
            closeBonusModal();
            if (this.adminTab === 'payroll') this.renderAdminPage();
            this.openPayrollSummaryModal();
          });
        };
        document.getElementById('payroll-add-hours-btn')?.addEventListener('click', openBonusHoursModal);
        document.getElementById('payroll-print-btn')?.addEventListener('click', () => {
          const tableHtml = bodyEl.querySelector('.admin-table-wrap')?.innerHTML || '';
          const w = window.open('', '_blank', 'width=1200,height=780');
          if (!w) {
            window.print();
            return;
          }
          w.document.write(`<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8">
  <title>Bảng Chốt Công & Tổng Lương Tháng ${monthStr}</title>
  <style>
    @page { size: A4 landscape; margin: 14mm; }
    body { font-family: Arial, Helvetica, sans-serif; color: #111827; margin: 0; padding: 12px; }
    h1 { font-size: 18px; margin: 0 0 6px; }
    .meta { font-size: 13px; color: #374151; margin-bottom: 14px; display: flex; justify-content: space-between; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th, td { border: 1px solid #d1d5db; padding: 7px 8px; text-align: left; }
    th { background: #f3f4f6; font-weight: 700; }
    .sign-row { display: flex; justify-content: space-between; margin-top: 28px; font-size: 13px; text-align: center; }
    .sign-col { width: 220px; }
    .sign-col strong { display: block; margin-bottom: 54px; }
  </style>
</head>
<body>
  <h1>BẢNG CHỐT CÔNG &amp; TỔNG LƯƠNG THÁNG ${monthStr}</h1>
  <div class="meta">
    <span><strong>Đơn vị:</strong> CÔNG TY TNHH CÔNG NGHỆ OSCAL GEAR VIỆT NAM (MST: 3603891904)</span>
    <span><strong>Tổng quỹ lương:</strong> ${formatVND(grandTotal)}</span>
  </div>
  ${tableHtml}
  <div class="sign-row">
    <div class="sign-col"><strong>Người lập bảng</strong>(Ký, ghi rõ họ tên)</div>
    <div class="sign-col"><strong>Kế toán</strong>(Ký, ghi rõ họ tên)</div>
    <div class="sign-col"><strong>Giám đốc / Chủ đơn vị</strong>(Ký, đóng dấu)</div>
  </div>
</body>
</html>`);
          w.document.close();
          w.focus();
          w.print();
        });
        document.getElementById('payroll-confirm-close-btn')?.addEventListener('click', () => {
          this.logAudit(`Chốt công tháng ${monthStr}`, `Tổng quỹ lương: ${formatVND(grandTotal)}`);
          this.showToast(`Đã chốt công tháng ${monthStr} (${formatVND(grandTotal)})!`);
          modal?.classList.remove('open');
          this.drawerBackdrop?.classList.remove('open');
          modal?.setAttribute('aria-hidden', 'true');
          this.drawerBackdrop?.setAttribute('aria-hidden', 'true');
        });
      }
      modal?.classList.add('open');
      this.drawerBackdrop?.classList.add('open');
      modal?.setAttribute('aria-hidden', 'false');
      this.drawerBackdrop?.setAttribute('aria-hidden', 'false');
    }

    openGroupMembersModal() {
      const users = this.loadUsers();
      const staffMembers = users
        .map((u, idx) => ({ ...u, _code: `TK${String(idx + 1).padStart(3, '0')}` }))
        .filter((u) => u.role === 'staff' || u.role === 'support');
      const totalMembers = 1 + staffMembers.length;

      if (!document.getElementById('drawer-backdrop')) {
        document.body.insertAdjacentHTML('beforeend', '<div id="drawer-backdrop" class="drawer-backdrop" aria-hidden="true"></div>');
        this.drawerBackdrop = document.getElementById('drawer-backdrop');
      }
      let modal = document.getElementById('admin-user-detail-modal');
      if (!modal) {
        const firstUser = users[0]?.username;
        if (firstUser) {
          this.openAdminUserDetailModal(firstUser);
          modal = document.getElementById('admin-user-detail-modal');
        }
      }
      const dialogEl = modal?.querySelector('.checkout-dialog');
      dialogEl?.classList.add('studio-word-dialog');
      const titleEl = document.getElementById('admin-user-modal-title');
      const bodyEl = document.getElementById('admin-user-modal-body');
      if (titleEl) titleEl.textContent = `Thành viên nhóm OSCALGEAR (${totalMembers} thành viên)`;
      if (bodyEl) {
        bodyEl.innerHTML = `
          <div class="admin-table-wrap">
            <table class="admin-data-table">
              <thead>
                <tr>
                  <th>Mã nhân viên</th>
                  <th>Tên tài khoản nhân viên</th>
                  <th>Ngày tạo tài khoản</th>
                  <th>Email / SĐT liên hệ</th>
                  <th>Trạng thái</th>
                  <th>Nhiệm vụ / Chức năng được quyền</th>
                  ${this.isAdmin() ? '<th>Chức năng</th>' : ''}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong style="color:var(--pink);">ADMIN-001</strong></td>
                  <td><strong>👑 Chủ nhóm (Admin)</strong></td>
                  <td>Hệ thống gốc</td>
                  <td>oscalhaune1904@gmail.com</td>
                  <td><span class="admin-badge success">Đang hoạt động</span></td>
                  <td><span class="admin-badge success">Chủ nhóm &bull; Toàn quyền quản trị</span></td>
                  ${this.isAdmin() ? '<td><span style="font-size:0.78rem;color:var(--text-muted);">Được bảo vệ</span></td>' : ''}
                </tr>
                ${staffMembers
                  .map(
                    (st) => `
                    <tr>
                      <td><strong style="color:var(--pink);">${escapeHtml(st._code)}</strong></td>
                      <td><strong>👤 ${escapeHtml(st.username)}</strong></td>
                      <td>${escapeHtml(st.createdAt || 'Chưa rõ')}</td>
                      <td>${escapeHtml(st.contact || 'Chưa cập nhật')}</td>
                      <td>${
                        st.banned
                          ? '<span class="admin-badge danger">Đã bị khóa</span>'
                          : this.isUserOnline(st.username)
                            ? '<span class="admin-badge success">Đang hoạt động</span>'
                            : '<span class="admin-badge" style="opacity:0.7;">Ngoại tuyến</span>'
                      }</td>
                      <td><span class="admin-badge">${st.role === 'staff' ? 'NV Duyệt đơn &amp; Mã giảm giá' : 'Nhân viên Chăm sóc khách hàng (CSKH)'}</span></td>
                      ${
                        this.isAdmin()
                          ? `<td><button type="button" class="admin-action-btn danger" data-kick-member="${escapeHtml(st.username)}">Kick thành viên</button></td>`
                          : ''
                      }
                    </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        `;
        bodyEl.querySelectorAll('[data-kick-member]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const uname = btn.dataset.kickMember;
            const list = this.loadUsers();
            const target = list.find((x) => x.username === uname);
            if (!target) return;
            target.role = 'user';
            this.saveUsers(list);
            this.logAudit('Kick thành viên nhóm', uname);
            this.showToast(`Đã kick ${uname} khỏi nhóm nhân viên!`);
            this.openGroupMembersModal();
            if (document.getElementById('admin-page-root')) {
              this.renderAdminModal();
            }
          });
        });
      }
      modal?.classList.add('open');
      this.drawerBackdrop?.classList.add('open');
      modal?.setAttribute('aria-hidden', 'false');
      this.drawerBackdrop?.setAttribute('aria-hidden', 'false');
    }

    openTeamChatModal() {
      if (!this.currentUser || !['staff', 'support'].includes(this.currentUser.role)) return;
      if (!this.adminModal) this.mountAdminModal();
      this.adminModal = document.getElementById('admin-modal');
      this.adminBody = document.getElementById('admin-body');
      const titleEl = document.getElementById('admin-modal-title');
      if (titleEl) titleEl.textContent = 'OSCALGEAR - nhóm nhân viên kĩ thuật';

      const roleLabel = this.currentUser.role === 'staff' ? 'NV Duyệt đơn' : 'CSKH';
      const renderChat = () => {
        if (!this.adminBody) return;
        const msgs = this.loadTeamChat();
        const users = this.loadUsers();
        const staffMembers = users
          .map((u, idx) => ({ ...u, _code: `TK${String(idx + 1).padStart(3, '0')}` }))
          .filter((u) => (u.role === 'staff' || u.role === 'support') && !u.banned);
        const totalMembers = 1 + staffMembers.length;
        this.adminBody.innerHTML = `
          <div style="display:grid;gap:12px;">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
              <span style="font-size:0.84rem;color:var(--text-muted);">Chủ nhóm: <strong style="color:var(--pink);">Admin</strong> &bull; Bạn: <strong>${escapeHtml(this.currentUser.username)} (${roleLabel})</strong></span>
              <button type="button" id="staff-toggle-members-btn" class="admin-action-btn" style="border-color:var(--pink);color:var(--pink);">(${totalMembers} thành viên)</button>
            </div>
            <div class="team-chat-box">
              ${
                msgs.length === 0
                  ? '<p style="color:var(--text-muted);font-size:0.86rem;text-align:center;margin:20px 0;">Chưa có tin nhắn nào. Hãy nhắn tin trao đổi công việc cùng Quản trị và các nhân viên khác!</p>'
                  : msgs
                      .map((m) => {
                        const isMe = !m.isOwner && m.sender === this.currentUser.username;
                        return `
                        <div class="team-chat-msg ${isMe ? 'me' : ''}">
                          <div class="team-chat-meta">
                            <strong>${m.isOwner ? '👑 Chủ nhóm (Admin)' : isMe ? `👤 Bạn (${escapeHtml(m.roleLabel || 'Nhân viên')})` : `👤 ${escapeHtml(m.sender)} (${escapeHtml(m.roleLabel || 'Nhân viên')})`}</strong>
                            <span style="color:var(--text-muted);">${escapeHtml(m.at)}</span>
                          </div>
                          <div style="font-size:0.9rem;color:var(--text-main);">${escapeHtml(m.text)}</div>
                        </div>`;
                      })
                      .join('')
              }
            </div>
            <form id="staff-team-chat-form" class="admin-toolbar" style="margin:0;">
              <input name="text" class="admin-inline-input" required placeholder="Nhập tin nhắn gửi nhóm OSCALGEAR..." style="flex:1;min-width:200px;">
              <button type="submit" class="btn btn-primary" style="padding:8px 18px;font-size:0.85rem;">Gửi tin nhắn</button>
            </form>
          </div>
        `;
        document.getElementById('staff-toggle-members-btn')?.addEventListener('click', () => {
          this.openGroupMembersModal();
        });
        document.getElementById('staff-team-chat-form')?.addEventListener('submit', (e) => {
          e.preventDefault();
          const text = String(new FormData(e.target).get('text') || '').trim();
          if (!text) return;
          this.postTeamChatMessage(this.currentUser.username, roleLabel, text, false);
          renderChat();
        });
      };

      renderChat();
      this.adminModal?.classList.add('open');
      this.drawerBackdrop?.classList.add('open');
      this.adminModal?.setAttribute('aria-hidden', 'false');
      this.drawerBackdrop?.setAttribute('aria-hidden', 'false');
    }

    openRoleWorkspace(role) {
      if (!this.currentUser || this.currentUser.role !== role) return;
      if (!this.adminModal) this.mountAdminModal();
      this.adminModal = document.getElementById('admin-modal');
      this.adminBody = document.getElementById('admin-body');
      const titleEl = document.getElementById('admin-modal-title');
      if (titleEl) {
        titleEl.textContent =
          role === 'staff'
            ? `Nhân viên: Duyệt đơn & Mã giảm giá (${this.currentUser.username})`
            : `Nhân viên: Chăm sóc khách hàng (${this.currentUser.username})`;
      }

      const renderWorkspace = () => {
        if (!this.adminBody) return;
        if (role === 'staff') {
          const orders = this.loadOrders();
          const coupons = this.getCoupons();
          const activeSubTab = this._staffSubTab || 'orders';
          const orderStatuses = [
            'Chờ xác nhận',
            'Chờ lấy hàng',
            'Chờ giao hàng',
            'Đang giao',
            'Giao thành công',
            'Đã hủy',
            'Trả hàng',
          ];

          const ordersHtml =
            orders.length === 0
              ? '<p style="color:var(--text-muted);font-size:0.9rem;">Chưa có đơn hàng nào.</p>'
              : `<div class="admin-list">${orders
                  .map((o, idx) => {
                    const st = String(o.status || 'Chờ xác nhận');
                    const b = this.getOrderStatusBucket(st);
                    const badgeClass = (b === 'cancelled' || b === 'return') ? 'danger' : ['pickup', 'wait_ship', 'shipping', 'rate'].includes(b) ? 'success' : '';
                    const productNames = (o.items || []).map((i) => `${escapeHtml(i.name)} (x${i.qty})`).join(', ');
                    return `
                    <div class="admin-card">
                      <div class="admin-card-head">
                        <strong>#${escapeHtml(o.orderCode)} — ${escapeHtml(o.name)} (${escapeHtml(o.phone)})</strong>
                        <span class="admin-badge ${badgeClass}">${escapeHtml(st)}</span>
                      </div>
                      <div style="font-size:0.86rem;color:var(--text-main);font-weight:600;">Sản phẩm: ${productNames || 'Chưa rõ'} • Tổng: <strong style="color:var(--pink);">${formatVND(o.total || 0)}</strong></div>
                      <div style="font-size:0.82rem;color:var(--text-muted);">Địa chỉ: ${escapeHtml(o.address)} • ${escapeHtml(o.createdAt || '')}</div>
                      ${o.cancelRequested ? `<div style="font-size:0.78rem;color:var(--status-danger);font-weight:700;">⚠ Khách yêu cầu hủy đơn</div>` : ''}
                      ${o.returnRequested ? `<div style="font-size:0.78rem;color:var(--status-danger);font-weight:700;">⚠ Khách yêu cầu trả hàng</div>` : ''}
                      <div class="admin-actions-row">
                        <button type="button" class="admin-action-btn approve" data-staff-order="approve" data-idx="${idx}" ${b === 'confirm' ? '' : 'disabled'}>Xác nhận đơn (&rarr; Chờ lấy hàng)</button>
                        <button type="button" class="admin-action-btn" data-staff-order="pack" data-idx="${idx}" ${b === 'pickup' ? '' : 'disabled'}>Chờ giao hàng</button>
                        <button type="button" class="admin-action-btn approve" data-staff-order="ship" data-idx="${idx}" ${(b === 'pickup' || b === 'wait_ship') ? '' : 'disabled'}>Đã lấy hàng (&rarr; Đang giao)</button>
                        <button type="button" class="admin-action-btn" data-staff-order="togglePaid" data-idx="${idx}" ${b === 'shipping' ? '' : 'disabled'}>${o.paid ? 'Đã nhận tiền ✓' : 'Đã nhận tiền'}</button>
                        <button type="button" class="admin-action-btn approve" data-staff-order="complete" data-idx="${idx}" ${(b === 'shipping' && o.paid) ? '' : 'disabled'}>Giao thành công</button>
                        <button type="button" class="admin-action-btn danger" data-staff-order="reject" data-idx="${idx}" ${(o.cancelRequested && b !== 'cancelled' && b !== 'rate' && b !== 'return') ? '' : 'disabled'}>Hủy đơn</button>
                        <button type="button" class="admin-action-btn danger" data-staff-order="return" data-idx="${idx}" ${(o.returnRequested && b !== 'return') ? '' : 'disabled'}>Trả hàng</button>
                      </div>
                    </div>`;
                  })
                  .join('')}</div>`;

          const couponsHtml = `
            <div class="admin-subpanel" style="margin-bottom:0;">
              <h3>Thêm &amp; Quản lý Mã giảm giá</h3>
              <form id="staff-add-coupon-form" class="admin-toolbar">
                <input name="code" class="admin-inline-input" placeholder="Mã (VD: VIP15)" required style="width:130px;text-transform:uppercase;">
                <select name="type" class="admin-inline-select">
                  <option value="percent">Giảm theo %</option>
                  <option value="fixed">Giảm tiền cố định (₫)</option>
                </select>
                <input name="value" type="number" min="1" class="admin-inline-input" placeholder="Giá trị" required style="width:130px;">
                <button type="submit" class="admin-action-btn approve">+ Thêm mã</button>
              </form>
              <div class="admin-list">
                ${Object.entries(coupons)
                  .map(
                    ([code, c]) => `
                    <div class="admin-audit-item">
                      <div><strong>${escapeHtml(code)}</strong> — ${escapeHtml(c.label)} <span class="admin-badge ${c.active === false ? 'danger' : 'success'}">${c.active === false ? 'Đang tắt' : 'Đang bật'}</span></div>
                      <div class="admin-actions-row" style="margin:0;">
                        <button type="button" class="admin-action-btn" data-staff-coupon-toggle="${escapeHtml(code)}">${c.active === false ? 'Bật mã' : 'Tắt mã'}</button>
                        <button type="button" class="admin-action-btn danger" data-staff-coupon-del="${escapeHtml(code)}">Xóa</button>
                      </div>
                    </div>`
                  )
                  .join('')}
              </div>
            </div>
          `;

          this.adminBody.innerHTML = `
            <div class="admin-tabs">
              <button type="button" class="admin-tab-btn ${activeSubTab === 'orders' ? 'active' : ''}" data-staff-tab="orders">Duyệt đơn hàng (${orders.length})</button>
              <button type="button" class="admin-tab-btn ${activeSubTab === 'coupons' ? 'active' : ''}" data-staff-tab="coupons">Mã giảm giá (${Object.keys(coupons).length})</button>
            </div>
            ${activeSubTab === 'orders' ? ordersHtml : couponsHtml}
          `;

          this.adminBody.querySelectorAll('[data-staff-tab]').forEach((b) => {
            b.addEventListener('click', () => {
              this._staffSubTab = b.dataset.staffTab;
              renderWorkspace();
            });
          });
          this.adminBody.querySelectorAll('[data-staff-order-status]').forEach((sel) => {
            sel.addEventListener('change', () => {
              const idx = Number(sel.dataset.staffOrderStatus);
              const list = this.loadOrders();
              if (!list[idx]) return;
              list[idx].status = sel.value;
              try { localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(list)); } catch {}
              this.scheduleStoreDataSync('merge');
              this.logAudit(`NV ${this.currentUser.username} cập nhật đơn`, `#${list[idx].orderCode} -> ${sel.value}`);
              this.showToast(`Đã chuyển đơn sang "${sel.value}"`);
              renderWorkspace();
            });
          });
          this.adminBody.querySelectorAll('[data-staff-order]').forEach((b) => {
            b.addEventListener('click', () => {
              const idx = Number(b.dataset.idx);
              const act = b.dataset.staffOrder;
              const list = this.loadOrders();
              if (!list[idx]) return;
              if (act === 'approve') list[idx].status = 'Chờ lấy hàng';
              if (act === 'pack') list[idx].status = 'Chờ giao hàng';
              if (act === 'ship') list[idx].status = 'Đang giao';
              if (act === 'togglePaid') {
                list[idx].paid = !list[idx].paid;
                try { localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(list)); } catch {}
                this.scheduleStoreDataSync('merge');
                this.showToast(list[idx].paid ? 'Đã xác nhận nhận tiền!' : 'Đã bỏ xác nhận tiền.');
                renderWorkspace();
                return;
              }
              if (act === 'complete') list[idx].status = 'Giao thành công';
              if (act === 'reject') list[idx].status = 'Đã hủy';
              if (act === 'return') list[idx].status = 'Trả hàng';
              try { localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(list)); } catch {}
              this.scheduleStoreDataSync('merge');
              this.logAudit(`NV ${this.currentUser.username} cập nhật đơn`, `#${list[idx].orderCode} -> ${list[idx].status}`);
              this.showToast(`Đã cập nhật: ${list[idx].status}`);
              renderWorkspace();
            });
          });
          document.getElementById('staff-add-coupon-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            const code = String(fd.get('code') || '').trim().toUpperCase();
            const type = String(fd.get('type') || 'percent');
            const value = Number(fd.get('value') || 0);
            if (!code || value <= 0) return;
            const map = this.getCoupons();
            map[code] = { type, value, label: type === 'percent' ? `Giảm ${value}%` : `Giảm ${formatVND(value)}`, active: true };
            this.saveCoupons(map);
            this.showToast(`Đã thêm mã ${code}`);
            renderWorkspace();
          });
          this.adminBody.querySelectorAll('[data-staff-coupon-toggle]').forEach((b) => {
            b.addEventListener('click', () => {
              const map = this.getCoupons();
              const c = map[b.dataset.staffCouponToggle];
              if (!c) return;
              c.active = c.active === false;
              this.saveCoupons(map);
              renderWorkspace();
            });
          });
          this.adminBody.querySelectorAll('[data-staff-coupon-del]').forEach((b) => {
            b.addEventListener('click', () => {
              const map = this.getCoupons();
              delete map[b.dataset.staffCouponDel];
              this.saveCoupons(map);
              renderWorkspace();
            });
          });
        } else if (role === 'support') {
          const users = this.loadUsers();
          const feedbacks = this.loadFeedbacks();
          const consults = this.loadConsults();
          const getAccCode = (uname) => {
            if (!uname) return 'KHÁCH';
            const uIdx = users.findIndex((u) => u.username === uname);
            return uIdx >= 0 ? `TK${String(uIdx + 1).padStart(3, '0')}` : 'KHÁCH';
          };
          const rows = [
            ...feedbacks.map((fb, idx) => ({
              kind: 'fb',
              idx,
              code: fb.code,
              accCode: getAccCode(fb.accountUsername),
              accName: fb.accountUsername || fb.customerName || 'Khách vãng lai',
              createdAt: fb.createdAt || '',
              contact: fb.contact || fb.customerName || '—',
              resolved: Boolean(fb.resolved),
              topic: `${fb.rating || 5}★ • ${fb.topic || 'Đánh giá'}`,
              message: fb.message || '',
              adminReply: fb.adminReply || '',
            })),
            ...consults.map((c, idx) => ({
              kind: 'consult',
              idx,
              code: c.code,
              accCode: getAccCode(c.accountUsername),
              accName: c.accountUsername || c.name || 'Khách vãng lai',
              createdAt: c.createdAtText || '',
              contact: c.contact || '—',
              resolved: Boolean(c.resolved),
              topic: `Tư vấn • ${c.topic || ''}`,
              message: c.message || '',
              adminReply: c.adminReply || '',
            })),
          ];

          this.adminBody.innerHTML =
            rows.length === 0
              ? '<p style="color:var(--text-muted);font-size:0.9rem;">Hiện chưa có phản hồi hay yêu cầu tư vấn nào.</p>'
              : `
                <div class="admin-table-wrap">
                  <table class="admin-data-table">
                    <thead>
                      <tr>
                        <th>Mã tài khoản</th>
                        <th>Tên tài khoản</th>
                        <th>Ngày tạo</th>
                        <th>Email / Liên hệ</th>
                        <th>Trạng thái</th>
                        <th>Trả lời khách hàng</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${rows
                        .map(
                          (r) => `
                          <tr>
                            <td><strong style="color:var(--pink);">${escapeHtml(r.accCode)}</strong><div style="font-size:0.72rem;color:var(--text-muted);">#${escapeHtml(r.code)}</div></td>
                            <td><strong>${escapeHtml(r.accName)}</strong><div style="font-size:0.74rem;color:var(--text-muted);">${escapeHtml(r.topic)}</div></td>
                            <td style="font-size:0.78rem;">${escapeHtml(r.createdAt)}</td>
                            <td style="font-size:0.8rem;">${escapeHtml(r.contact)}</td>
                            <td><span class="admin-badge ${r.resolved ? 'success' : 'danger'}">${r.resolved ? 'Đã trả lời' : 'Chờ feedback'}</span></td>
                            <td>
                              <div style="font-size:0.8rem;color:var(--text-body);margin-bottom:6px;max-width:250px;">${escapeHtml(r.message)}</div>
                              ${
                                r.adminReply
                                  ? `<div style="font-size:0.78rem;color:var(--status-green);margin-bottom:6px;"><strong>Đã feedback:</strong> ${escapeHtml(r.adminReply)}</div>
                                     <button type="button" class="admin-action-btn approve" disabled>Đã feedback ✓</button>`
                                  : `<form class="cskh-reply-form" data-kind="${r.kind}" data-idx="${r.idx}" style="display:grid;gap:6px;">
                                      <textarea rows="2" required placeholder="Nhập nội dung trả lời khách hàng (chỉ gửi 1 lần)..." class="admin-inline-input" style="width:100%;"></textarea>
                                      <div><button type="submit" class="admin-action-btn approve">Trả lời khách hàng</button></div>
                                    </form>`
                              }
                            </td>
                          </tr>`
                        )
                        .join('')}
                    </tbody>
                  </table>
                </div>`;

          this.adminBody.querySelectorAll('.cskh-reply-form').forEach((f) => {
            f.addEventListener('submit', (e) => {
              e.preventDefault();
              const text = f.querySelector('textarea')?.value.trim() || '';
              if (!text) return;
              const idx = Number(f.dataset.idx);
              const at = new Date().toLocaleString('vi-VN');
              if (f.dataset.kind === 'fb') {
                const list = this.loadFeedbacks();
                if (!list[idx] || list[idx].adminReply) return;
                list[idx].adminReply = text;
                list[idx].adminRepliedBy = this.currentUser.username;
                list[idx].adminRepliedAt = at;
                list[idx].resolved = true;
                try { localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(list)); } catch {}
              } else {
                const list = this.loadConsults();
                if (!list[idx] || list[idx].adminReply) return;
                list[idx].adminReply = text;
                list[idx].adminRepliedBy = this.currentUser.username;
                list[idx].adminRepliedAt = at;
                list[idx].resolved = true;
                try { localStorage.setItem(CONSULT_STORAGE_KEY, JSON.stringify(list)); } catch {}
              }
              this.renderConsultHistory();
              this.showToast('Đã gửi phản hồi tới khách hàng!');
              renderWorkspace();
            });
          });
        }
      };

      renderWorkspace();
      this.adminModal?.classList.add('open');
      this.drawerBackdrop?.classList.add('open');
      this.adminModal?.setAttribute('aria-hidden', 'false');
      this.drawerBackdrop?.setAttribute('aria-hidden', 'false');
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    window.oscalApp = new OscalStoreApp();
  });
})();
