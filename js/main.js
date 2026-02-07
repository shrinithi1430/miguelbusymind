// ==================== CART MANAGEMENT ====================
class Cart {
  constructor() {
    this.items = this.loadCart();
  }

  loadCart() {
    const saved = localStorage.getItem('cart');
    return saved ? JSON.parse(saved) : [];
  }

  saveCart() {
    localStorage.setItem('cart', JSON.stringify(this.items));
    this.updateCartUI();
  }

  addItem(product) {
    const existingItem = this.items.find(item => item.id === product.id);
    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      this.items.push({ ...product, quantity: 1 });
    }
    this.saveCart();
    this.showNotification(`"${product.title}" added to cart!`);
  }

  removeItem(productId) {
    this.items = this.items.filter(item => item.id !== productId);
    this.saveCart();
  }

  updateQuantity(productId, quantity) {
    const item = this.items.find(item => item.id === productId);
    if (item && quantity > 0) {
      item.quantity = quantity;
      this.saveCart();
    }
  }

  getTotal() {
    return this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  }

  getCount() {
    return this.items.reduce((sum, item) => sum + item.quantity, 0);
  }

  updateCartUI() {
    const cartCount = document.querySelector('.cart-count');
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');

    if (cartCount) {
      const count = this.getCount();
      cartCount.textContent = count;
      cartCount.style.display = count > 0 ? 'flex' : 'none';
    }

    // Update cart modal display
    if (cartItems) {
      if (this.items.length === 0) {
        cartItems.innerHTML = '<p style="text-align: center; color: var(--light-text);">Your cart is empty. <a href="products.html" style="color: var(--pastel-blue);">Start shopping!</a></p>';
      } else {
        cartItems.innerHTML = this.items.map(item => `
          <div style="display: flex; justify-content: space-between; align-items: center; padding: 1rem; border-bottom: 1px solid var(--light-gray);">
            <div style="flex: 1;">
              <p style="font-weight: 600; margin-bottom: 0.25rem;">${item.title}</p>
              <p style="font-size: 0.9rem; color: var(--light-text); margin: 0;">$${item.price.toFixed(2)} each</p>
            </div>
            <div style="display: flex; align-items: center; gap: 0.5rem;">
              <input type="number" min="1" value="${item.quantity}" style="width: 50px; padding: 0.4rem; border: 1px solid var(--light-gray); border-radius: 5px;" onchange="window.cart.updateQuantity('${item.id}', parseInt(this.value))">
              <button onclick="window.cart.removeItem('${item.id}')" style="background: var(--pastel-orange); color: white; border: none; border-radius: 5px; padding: 0.4rem 0.8rem; cursor: pointer; font-weight: 600;">✕</button>
            </div>
          </div>
        `).join('');
      }
    }

    if (cartTotal) {
      cartTotal.textContent = '$' + this.getTotal().toFixed(2);
    }
  }

  showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    notification.style.cssText = `
      position: fixed;
      top: 100px;
      right: 20px;
      background: linear-gradient(135deg, var(--pastel-green), var(--accent-green));
      color: white;
      padding: 1rem 1.5rem;
      border-radius: 50px;
      box-shadow: var(--shadow-hover);
      z-index: 3000;
      animation: slideInRight 0.5s ease;
    `;
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
  }

  clear() {
    this.items = [];
    this.saveCart();
  }
}

// ==================== MOBILE MENU ====================
function initMobileMenu() {
  const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
  const navLinks = document.querySelector('.nav-links');

  if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', () => {
      navLinks.classList.toggle('active');
      mobileMenuBtn.textContent = navLinks.classList.contains('active') ? '✕' : '☰';
    });

    // Close menu when link is clicked
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('active');
        mobileMenuBtn.textContent = '☰';
      });
    });
  }
}

// ==================== SCROLL ANIMATIONS ====================
function initScrollAnimations() {
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('fade-in');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  document.querySelectorAll('.card, .category-card, .feature-item, .testimonial').forEach(element => {
    observer.observe(element);
  });
}

// ==================== PRODUCT FILTERING ====================
function initProductFilters() {
  const filterButtons = document.querySelectorAll('.filter-btn');
  const productCards = document.querySelectorAll('[data-category]');

  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      filterButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const category = btn.dataset.category;

      productCards.forEach(card => {
        if (category === 'all' || card.dataset.category === category) {
          card.style.display = 'block';
          setTimeout(() => card.classList.add('fade-in'), 10);
        } else {
          card.style.display = 'none';
          card.classList.remove('fade-in');
        }
      });
    });
  });
}

// ==================== SEARCH FUNCTIONALITY ====================
function initSearch() {
  const searchInput = document.querySelector('.search-input');
  if (!searchInput) return;

  searchInput.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase();
    const productCards = document.querySelectorAll('[data-searchable]');

    productCards.forEach(card => {
      const title = card.querySelector('.card-title').textContent.toLowerCase();
      const description = card.querySelector('.card-description').textContent.toLowerCase();

      if (title.includes(query) || description.includes(query)) {
        card.style.display = 'block';
        card.classList.add('fade-in');
      } else {
        card.style.display = 'none';
      }
    });
  });
}

// ==================== SORTING ====================
function initSorting() {
  const sortSelect = document.querySelector('.sort-select');
  if (!sortSelect) return;

  sortSelect.addEventListener('change', (e) => {
    const sortType = e.target.value;
    const container = document.querySelector('.products-grid');
    if (!container) return;

    const cards = Array.from(container.querySelectorAll('[data-searchable]'));

    cards.sort((a, b) => {
      const priceA = parseFloat(a.querySelector('.card-price').textContent);
      const priceB = parseFloat(b.querySelector('.card-price').textContent);
      const titleA = a.querySelector('.card-title').textContent;
      const titleB = b.querySelector('.card-title').textContent;

      switch (sortType) {
        case 'price-low':
          return priceA - priceB;
        case 'price-high':
          return priceB - priceA;
        case 'name-asc':
          return titleA.localeCompare(titleB);
        case 'name-desc':
          return titleB.localeCompare(titleA);
        default:
          return 0;
      }
    });

    container.innerHTML = '';
    cards.forEach(card => container.appendChild(card));
  });
}

// ==================== SMOOTH SCROLL TO SECTIONS ====================
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
}

// ==================== MODAL FUNCTIONALITY ====================
function initModal() {
  const modals = document.querySelectorAll('.modal');
  const closeButtons = document.querySelectorAll('.modal-close');

  closeButtons.forEach(btn => {
    btn.addEventListener('click', function () {
      this.closest('.modal').style.display = 'none';
    });
  });

  window.addEventListener('click', (e) => {
    modals.forEach(modal => {
      if (e.target === modal) {
        modal.style.display = 'none';
      }
    });
  });
}

function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
  }
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
  }
}

// ==================== FORM VALIDATION ====================
function initFormValidation() {
  const forms = document.querySelectorAll('form');

  forms.forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const inputs = form.querySelectorAll('input[required], textarea[required]');
      let isValid = true;

      inputs.forEach(input => {
        if (!input.value.trim()) {
          isValid = false;
          input.style.borderColor = 'var(--pastel-orange)';
        } else {
          input.style.borderColor = 'var(--light-gray)';
        }
      });

      if (isValid) {
        // Show success message
        const successMsg = document.createElement('div');
        successMsg.className = 'success-message';
        successMsg.textContent = 'Form submitted successfully!';
        successMsg.style.cssText = `
          position: fixed;
          top: 100px;
          right: 20px;
          background: linear-gradient(135deg, var(--pastel-green), var(--accent-green));
          color: white;
          padding: 1rem 1.5rem;
          border-radius: 50px;
          box-shadow: var(--shadow-hover);
          z-index: 3000;
          animation: slideInRight 0.5s ease;
        `;
        document.body.appendChild(successMsg);

        // Reset form
        form.reset();

        setTimeout(() => successMsg.remove(), 3000);
      }
    });
  });
}

// ==================== INITIALIZATION ====================
function init() {
  // Initialize cart
  window.cart = new Cart();
  window.cart.updateCartUI();

  // Initialize features
  initMobileMenu();
  initScrollAnimations();
  initProductFilters();
  initSearch();
  initSorting();
  initSmoothScroll();
  initModal();
  initFormValidation();

  // Add to cart buttons
  document.addEventListener('click', (e) => {
    if (e.target.classList.contains('btn-add-cart')) {
      const productCard = e.target.closest('[data-product-id]');
      if (productCard) {
        const product = {
          id: productCard.dataset.productId,
          title: productCard.querySelector('.card-title').textContent,
          price: parseFloat(productCard.querySelector('.card-price').textContent),
          image: productCard.querySelector('.card-image')?.src || ''
        };
        window.cart.addItem(product);
      }
    }
  });
}

// Start initialization when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
