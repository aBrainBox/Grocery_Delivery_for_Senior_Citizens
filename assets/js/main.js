/**
 * Core Application Logic (main.js)
 * Manages Cart state, header behaviours, catalog page filtering,
 * checkout stepper, contact forms, and general template interactivity.
 */

// Global state namespace
window.SeniorGrocery = {
  getCart() {
    try {
      return JSON.parse(localStorage.getItem('senior_grocery_cart')) || [];
    } catch (e) {
      return [];
    }
  },
  
  saveCart(cart) {
    localStorage.setItem('senior_grocery_cart', JSON.stringify(cart));
    this.updateCartCount();
    window.dispatchEvent(new Event('cartUpdated'));
  },

  addToCart(product, quantity = 1) {
    const cart = this.getCart();
    const existingIndex = cart.findIndex(item => item.id === product.id);
    
    if (existingIndex > -1) {
      cart[existingIndex].quantity += quantity;
    } else {
      cart.push({
        id: product.id,
        name: product.name,
        price: parseFloat(product.price),
        image: product.image || '',
        weight: product.weight || '1 unit',
        quantity: quantity
      });
    }
    
    this.saveCart(cart);
    this.showToast(`Added ${quantity} ${product.name} to your cart.`, 'success');
  },

  removeFromCart(productId) {
    let cart = this.getCart();
    const item = cart.find(i => i.id === productId);
    if (!item) return;

    cart = cart.filter(i => i.id !== productId);
    this.saveCart(cart);
    this.showToast(`Removed ${item.name} from your cart.`, 'danger');
  },

  updateQuantity(productId, quantity) {
    if (quantity <= 0) {
      this.removeFromCart(productId);
      return;
    }
    const cart = this.getCart();
    const item = cart.find(i => i.id === productId);
    if (item) {
      item.quantity = quantity;
      this.saveCart(cart);
    }
  },

  clearCart() {
    localStorage.removeItem('senior_grocery_cart');
    this.updateCartCount();
    window.dispatchEvent(new Event('cartUpdated'));
  },

  updateCartCount() {
    const cart = this.getCart();
    const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    const countBadges = document.querySelectorAll('.cart-count-badge');
    countBadges.forEach(badge => {
      badge.textContent = totalCount;
      badge.style.display = totalCount > 0 ? 'inline-block' : 'none';
    });
  },

  showToast(message, type = 'success') {
    // Create toast container if not exists
    let container = document.querySelector('.toast-container-custom');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container-custom';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast-custom ${type}`;
    
    // Choose appropriate SVG icon based on type
    let iconSvg = '';
    if (type === 'success') {
      iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" style="width: 24px; height: 24px;"><path fill-rule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm13.36-1.814a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z" clip-rule="evenodd" /></svg>`;
    } else {
      iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" style="width: 24px; height: 24px;"><path fill-rule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zm-1.72 6.97a.75.75 0 10-1.06 1.06L10.94 12l-1.72 1.72a.75.75 0 101.06 1.06L12 13.06l1.72 1.72a.75.75 0 101.06-1.06L13.06 12l1.72-1.72a.75.75 0 10-1.06-1.06L12 10.94l-1.72-1.72z" clip-rule="evenodd" /></svg>`;
    }

    toast.innerHTML = `
      ${iconSvg}
      <span class="accessibility-text">${message}</span>
    `;

    container.appendChild(toast);

    // Fade out and remove after 3 seconds
    setTimeout(() => {
      toast.classList.add('toast-exit');
      toast.addEventListener('animationend', () => {
        toast.remove();
      });
    }, 3000);
  }
};

// Document initialization
document.addEventListener('DOMContentLoaded', () => {
  // Update badges on boot
  SeniorGrocery.updateCartCount();

  // --- Sticky Header Behaviour ---
  const navbar = document.querySelector('.navbar-custom');
  if (navbar) {
    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 20);
    });
  }
  const dbHeader = document.querySelector('.dashboard-header, .dashboard-topbar');
  if (dbHeader) {
    window.addEventListener('scroll', () => {
      dbHeader.classList.toggle('scrolled', window.scrollY > 20);
    }, { passive: true });
  }

  // --- Mobile Hamburger Menu Handling ---
  const mobileToggle = document.getElementById('mobile-menu-toggle');
  const navContainer = document.getElementById('navbar-nav-container');
  
  if (mobileToggle && navContainer) {
    mobileToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const isExpanded = mobileToggle.getAttribute('aria-expanded') === 'true';
      mobileToggle.setAttribute('aria-expanded', !isExpanded);
      mobileToggle.classList.toggle('active', !isExpanded);
      navContainer.classList.toggle('show');
    });

    // Close when clicking outside navbar
    document.addEventListener('click', (e) => {
      if (navbar && !navbar.contains(e.target)) {
        navContainer.classList.remove('show');
        mobileToggle.setAttribute('aria-expanded', 'false');
        mobileToggle.classList.remove('active');
      }
    });

    // Close menu when clicking navigation link on mobile
    navContainer.addEventListener('click', (e) => {
      if (e.target.tagName === 'A' && !e.target.classList.contains('dropdown-toggle')) {
        navContainer.classList.remove('show');
        mobileToggle.setAttribute('aria-expanded', 'false');
        mobileToggle.classList.remove('active');
      }
    });
  }

  // --- Quantity Selector Interactive +/- Button bindings ---
  document.body.addEventListener('click', (e) => {
    const btn = e.target.closest('.qty-btn');
    if (!btn) return;
    
    const wrapper = btn.closest('.qty-control-wrapper');
    const input = wrapper ? wrapper.querySelector('.qty-input') : null;
    if (!input) return;

    let val = parseInt(input.value) || 1;
    const isPlus = btn.classList.contains('qty-btn-plus');
    
    if (isPlus) {
      val += 1;
    } else {
      if (val > 1) val -= 1;
    }
    
    input.value = val;

    // Trigger change event to alert external listeners (like cart managers)
    const event = new Event('change', { bubbles: true });
    input.dispatchEvent(event);

    // Apply micro-animation highlight
    wrapper.classList.add('qty-highlight');
    wrapper.addEventListener('animationend', () => {
      wrapper.classList.remove('qty-highlight');
    }, { once: true });
  });

  // --- Add To Cart Static Click bindings ---
  document.body.addEventListener('click', (e) => {
    const buyBtn = e.target.closest('.btn-buy-now');
    if (!buyBtn) return;

    e.preventDefault();
    const id = buyBtn.getAttribute('data-product-id');
    const name = buyBtn.getAttribute('data-product-name');
    const price = buyBtn.getAttribute('data-product-price');
    const weight = buyBtn.getAttribute('data-product-weight') || '1 unit';
    const image = buyBtn.getAttribute('data-product-image') || '';

    // Find quantity in card if present
    const card = buyBtn.closest('.product-card') || buyBtn.closest('.product-details-container');
    let quantity = 1;
    if (card) {
      const qtyInput = card.querySelector('.qty-input');
      if (qtyInput) {
        quantity = parseInt(qtyInput.value) || 1;
      }
    }

    SeniorGrocery.addToCart({ id, name, price, weight, image }, quantity);
  });

  // --- Accordion FAQ Interactive States ---
  const faqHeaders = document.querySelectorAll('.faq-header');
  faqHeaders.forEach(header => {
    header.addEventListener('click', () => {
      const isExpanded = header.getAttribute('aria-expanded') === 'true';
      const content = header.nextElementSibling;
      
      // Close other FAQs
      faqHeaders.forEach(otherHeader => {
        if (otherHeader !== header) {
          otherHeader.setAttribute('aria-expanded', 'false');
          otherHeader.nextElementSibling.classList.remove('show');
        }
      });

      header.setAttribute('aria-expanded', !isExpanded);
      content.classList.toggle('show');
    });
  });

  // --- Simple Catalog Filters/Search Simulation ---
  const shopGrid = document.getElementById('shop-product-grid');
  const searchInput = document.getElementById('shop-search-input');
  const sortSelect = document.getElementById('shop-sort-select');
  const filterCheckboxes = document.querySelectorAll('.shop-filter-checkbox');

  if (shopGrid) {
    // Dynamic filter function
    const performFiltering = () => {
      const query = searchInput ? searchInput.value.toLowerCase().trim() : '';
      const selectedCategories = Array.from(filterCheckboxes)
        .filter(cb => cb.checked)
        .map(cb => cb.value.toLowerCase());
      
      const cards = shopGrid.querySelectorAll('.product-card-col');
      let visibleCount = 0;
      
      cards.forEach(card => {
        const title = card.querySelector('.product-name').textContent.toLowerCase();
        const category = card.getAttribute('data-category').toLowerCase();
        
        const matchesSearch = title.includes(query);
        const matchesCategory = selectedCategories.length === 0 || selectedCategories.includes(category);
        
        if (matchesSearch && matchesCategory) {
          card.style.display = 'block';
          visibleCount++;
        } else {
          card.style.display = 'none';
        }
      });

      // No results notice handling
      let noResults = document.getElementById('no-results-notice');
      if (visibleCount === 0) {
        if (!noResults) {
          noResults = document.createElement('div');
          noResults.id = 'no-results-notice';
          noResults.className = 'col-12 text-center py-5';
          noResults.innerHTML = `
            <h3 class="text-muted mb-3">No Groceries Found</h3>
            <p>Try refining your search text or clear your category filters.</p>
          `;
          shopGrid.appendChild(noResults);
        }
      } else if (noResults) {
        noResults.remove();
      }
    };

    // Listeners
    if (searchInput) searchInput.addEventListener('input', performFiltering);
    filterCheckboxes.forEach(cb => cb.addEventListener('change', performFiltering));

    // Sort function
    if (sortSelect) {
      sortSelect.addEventListener('change', () => {
        const order = sortSelect.value; // 'price-asc', 'price-desc', 'name-asc'
        const cards = Array.from(shopGrid.querySelectorAll('.product-card-col'));
        
        cards.sort((a, b) => {
          const priceA = parseFloat(a.querySelector('.product-buy-row .btn-buy-now').getAttribute('data-product-price'));
          const priceB = parseFloat(b.querySelector('.product-buy-row .btn-buy-now').getAttribute('data-product-price'));
          const nameA = a.querySelector('.product-name').textContent.toLowerCase().trim();
          const nameB = b.querySelector('.product-name').textContent.toLowerCase().trim();
          
          if (order === 'price-asc') return priceA - priceB;
          if (order === 'price-desc') return priceB - priceA;
          return nameA.localeCompare(nameB);
        });

        // Append sorted cards back to parent container
        cards.forEach(card => shopGrid.appendChild(card));
      });
    }
  }

  // --- Contact form validation ---
  const contactForm = document.getElementById('accessible-contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      // Form elements values
      const name = document.getElementById('contact-name').value.trim();
      const email = document.getElementById('contact-email').value.trim();
      const message = document.getElementById('contact-message').value.trim();

      if (!name || !email || !message) {
        SeniorGrocery.showToast('Please fill out all required fields.', 'danger');
        return;
      }

      // Success mockup response
      SeniorGrocery.showToast(`Thank you, ${name}! Your inquiry has been sent. We'll get back to you shortly.`, 'success');
      contactForm.reset();
    });
  }

  // --- Newsletter Form mockups ---
  const newsletterForms = document.querySelectorAll('.newsletter-form');
  newsletterForms.forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const emailInput = form.querySelector('input[type="email"]');
      if (emailInput && emailInput.value.trim()) {
        SeniorGrocery.showToast(`Successfully subscribed! Enjoy senior-friendly recipes and delivery offers.`, 'success');
        form.reset();
      }
    });
  });

  // --- Back to Top Button ---
  const backToTopBtn = document.createElement('button');
  backToTopBtn.id = 'back-to-top';
  backToTopBtn.className = 'back-to-top-btn';
  backToTopBtn.setAttribute('aria-label', 'Back to top');
  backToTopBtn.innerHTML = `
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor">
      <path stroke-linecap="round" stroke-linejoin="round" d="M4.5 15.75l7.5-7.5 7.5 7.5" />
    </svg>
  `;
  document.body.appendChild(backToTopBtn);

  window.addEventListener('scroll', () => {
    if (window.scrollY > 300) {
      backToTopBtn.classList.add('show');
    } else {
      backToTopBtn.classList.remove('show');
    }
  });

  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });
});

