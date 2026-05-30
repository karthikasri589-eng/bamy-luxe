const appState = {
  user: null,
  products: [
    {
      id: 'bl001',
      name: 'Satin Evening Dress',
      category: 'Dresses',
      price: 238,
      rating: 4.9,
      image: 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=900&q=80',
      description: 'Flowing silhouette in luxury satin with a soft warm glow.'
    },
    {
      id: 'bl002',
      name: 'Cashmere Wrap Coat',
      category: 'Outerwear',
      price: 320,
      rating: 4.8,
      image: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=900&q=80',
      description: 'Elegant wrap coat with tailored shoulders and a cozy finish.'
    },
    {
      id: 'bl003',
      name: 'Silk Blouse',
      category: 'Tops',
      price: 145,
      rating: 4.7,
      image: 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=900&q=80',
      description: 'Soft silk with a flattering neckline and refined cuff detail.'
    },
    {
      id: 'bl004',
      name: 'Tailored Trousers',
      category: 'Bottoms',
      price: 198,
      rating: 4.6,
      image: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=900&q=80',
      description: 'High-waisted trousers with a fluid tapered profile.'
    },
    {
      id: 'bl005',
      name: 'Luxury Knit Set',
      category: 'Knitwear',
      price: 178,
      rating: 4.8,
      image: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=900&q=80',
      description: 'Coordinated knit top and trousers for effortless lounge elegance.'
    },
    {
      id: 'bl006',
      name: 'Golden Accent Midi',
      category: 'Dresses',
      price: 210,
      rating: 4.9,
      image: 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=900&q=80',
      description: 'Midi dress with delicate accents and luxe drape.'
    },
    {
      id: 'bl007',
      name: 'Leather Travel Bag',
      category: 'Accessories',
      price: 185,
      rating: 4.7,
      image: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=900&q=80',
      description: 'Structured travel bag in premium leather with signature stitching.'
    },
    {
      id: 'bl008',
      name: 'Pearl Detail Top',
      category: 'Tops',
      price: 162,
      rating: 4.8,
      image: 'https://images.unsplash.com/photo-1503341455253-b2e723bb3dbb?auto=format&fit=crop&w=900&q=80',
      description: 'Refined top accented with pearl buttons and melody sleeves.'
    }
  ],
  cart: [],
  orders: []
};

const selectors = {
  loginSection: document.getElementById('login-section'),
  homeSection: document.getElementById('home-section'),
  shopSection: document.getElementById('shop-section'),
  cartSection: document.getElementById('cart-section'),
  ordersSection: document.getElementById('orders-section'),
  accountSection: document.getElementById('account-section'),
  logoutButton: document.getElementById('logoutButton'),
  navLinks: document.querySelectorAll('.nav-link'),
  welcomeName: document.getElementById('welcomeName'),
  welcomeLocation: document.getElementById('welcomeLocation'),
  productGrid: document.getElementById('productGrid'),
  cartList: document.getElementById('cartList'),
  cartSubtotal: document.getElementById('cartSubtotal'),
  cartTotal: document.getElementById('cartTotal'),
  checkoutButton: document.getElementById('checkoutButton'),
  ordersList: document.getElementById('ordersList'),
  accountForm: document.getElementById('accountForm'),
  accountName: document.getElementById('accountName'),
  accountEmail: document.getElementById('accountEmail'),
  accountPhone: document.getElementById('accountPhone'),
  accountAge: document.getElementById('accountAge'),
  accountAddress: document.getElementById('accountAddress'),
  locationMap: document.getElementById('locationMap'),
  locationLabel: document.getElementById('locationLabel'),
  detectLocationButton: document.getElementById('detectLocationButton'),
  locationLat: document.getElementById('locationLat'),
  locationLng: document.getElementById('locationLng'),
  ordersCount: document.getElementById('ordersCount'),
  cartCount: document.getElementById('cartCount'),
  preferredCategory: document.getElementById('preferredCategory')
};

const storage = {
  load(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  },
  save(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  },
  remove(key) {
    localStorage.removeItem(key);
  }
};

function init() {
  appState.user = storage.load('bamyLuxeUser', null);
  appState.cart = storage.load('bamyLuxeCart', []);
  appState.orders = storage.load('bamyLuxeOrders', []);
  bindEvents();
  renderProducts();
  if (appState.user) {
    showSection('home-section');
    renderPage();
  } else {
    showSection('login-section');
  }
}

let locationMap = null;
let locationMarker = null;

function bindEvents() {
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', handleLogin);
  }
  selectors.logoutButton.addEventListener('click', handleLogout);
  selectors.navLinks.forEach((button) => {
    button.addEventListener('click', () => {
      selectors.navLinks.forEach((nav) => nav.classList.remove('active'));
      button.classList.add('active');
      showSection(button.dataset.section);
      if (button.dataset.section !== 'login-section') {
        renderPage();
      }
    });
  });
  selectors.checkoutButton.addEventListener('click', handleCheckout);
  selectors.accountForm.addEventListener('submit', handleAccountSave);
  if (selectors.detectLocationButton) {
    selectors.detectLocationButton.addEventListener('click', requestCurrentLocation);
  }
}

function requestCurrentLocation() {
  if (!navigator.geolocation) {
    alert('Geolocation is not available in your browser.');
    return;
  }
  navigator.geolocation.getCurrentPosition(
    (position) => {
      const { latitude, longitude } = position.coords;
      updateLocationDetails(latitude, longitude, 'Location detected by browser');
      reverseGeocode(latitude, longitude);
    },
    () => {
      alert('Please allow location access or choose your area from the map.');
    },
    { enableHighAccuracy: true, timeout: 10000 }
  );
}

function updateLocationDetails(lat, lng, label) {
  if (!appState.user) return;
  appState.user.location = appState.user.location || {};
  appState.user.location.lat = lat;
  appState.user.location.lng = lng;
  appState.user.location.label = label || appState.user.location.label || `Coordinates: ${lat.toFixed(4)}, ${lng.toFixed(4)}`;
  selectors.locationLat.value = lat.toFixed(6);
  selectors.locationLng.value = lng.toFixed(6);
  selectors.locationLabel.textContent = appState.user.location.label;
  storage.save('bamyLuxeUser', appState.user);
  if (locationMap) {
    locationMap.setView([lat, lng], 13);
    setMapMarker([lat, lng]);
  }
  renderPage();
}

function setupLocationMap() {
  if (!selectors.locationMap || typeof L === 'undefined') return;
  if (locationMap) return;
  locationMap = L.map(selectors.locationMap, {
    center: [20, 0],
    zoom: 2,
    scrollWheelZoom: false
  });
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors'
  }).addTo(locationMap);
  locationMap.on('click', (event) => {
    const { lat, lng } = event.latlng;
    updateLocationDetails(lat, lng, 'Location selected from map');
    reverseGeocode(lat, lng);
  });
  if (appState.user && appState.user.location && appState.user.location.lat && appState.user.location.lng) {
    const { lat, lng } = appState.user.location;
    locationMap.setView([lat, lng], 13);
    setMapMarker([lat, lng]);
  }
}

function setMapMarker(latlng) {
  if (!locationMap) return;
  if (locationMarker) {
    locationMarker.setLatLng(latlng);
  } else {
    locationMarker = L.marker(latlng, { riseOnHover: true }).addTo(locationMap);
  }
}

function reverseGeocode(lat, lng) {
  fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`)
    .then((response) => response.json())
    .then((result) => {
      if (result && result.display_name && appState.user) {
        appState.user.location = appState.user.location || {};
        appState.user.location.label = result.display_name;
        storage.save('bamyLuxeUser', appState.user);
        selectors.locationLabel.textContent = result.display_name;
        renderPage();
      }
    })
    .catch(() => {
      // ignore reverse geocode failures silently
    });
}

function renderLocationPanel() {
  if (!selectors.locationMap) return;
  setupLocationMap();
  const location = appState.user.location || {};
  selectors.locationLat.value = location.lat ? Number(location.lat).toFixed(6) : '';
  selectors.locationLng.value = location.lng ? Number(location.lng).toFixed(6) : '';
  selectors.locationLabel.textContent = location.label || 'Click on the map to choose your precise location.';
  if (location.lat && location.lng) {
    setMapMarker([location.lat, location.lng]);
    locationMap.setView([location.lat, location.lng], 13);
  }
}

function handleLogin(event) {
  if (event && typeof event.preventDefault === 'function') {
    event.preventDefault();
  }
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value.trim();
  if (!email || !password) {
    alert('Please provide a valid email and password.');
    return;
  }
  appState.user = {
    name: email.split('@')[0].replace(/[0-9]/g, '') || 'Luxe Guest',
    email,
    phone: '',
    age: '',
    address: '',
    signedInAt: new Date().toISOString()
  };
  storage.save('bamyLuxeUser', appState.user);
  window.location.href = 'products.html';
}

function loginFromButton() {
  handleLogin({ preventDefault() {} });
}

function handleLogout() {
  appState.user = null;
  storage.remove('bamyLuxeUser');
  showSection('login-section');
  selectNav(null);
}

function showSection(sectionId) {
  const sections = [
    selectors.loginSection,
    selectors.homeSection,
    selectors.shopSection,
    selectors.cartSection,
    selectors.ordersSection,
    selectors.accountSection
  ];
  sections.forEach((section) => {
    section.id === sectionId ? section.classList.remove('hidden') : section.classList.add('hidden');
  });
  selectors.logoutButton.style.display = sectionId === 'login-section' ? 'none' : 'inline-flex';
  if (sectionId === 'account-section' && locationMap) {
    setTimeout(() => locationMap.invalidateSize(), 200);
  }
}

function selectNav(sectionId) {
  selectors.navLinks.forEach((button) => {
    if (button.dataset.section === sectionId) {
      button.classList.add('active');
    } else {
      button.classList.remove('active');
    }
  });
}

function renderProducts() {
  selectors.productGrid.innerHTML = appState.products.map((product) => {
    return `
      <article class="product-card">
        <div class="product-image" style="background-image:url('${product.image}')"></div>
        <div class="product-body">
          <div class="product-meta"><span>${product.category}</span><span class="rating">${generateStars(product.rating)} ${product.rating}</span></div>
          <h3>${product.name}</h3>
          <p class="product-description">${product.description}</p>
          <div class="add-cart">
            <strong>$${product.price.toFixed(2)}</strong>
            <button class="primary-button" type="button" onclick="addToCart('${product.id}')">Add to Cart</button>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

function generateStars(rating) {
  const filled = Math.round(rating);
  return '★'.repeat(filled) + '☆'.repeat(5 - filled);
}

function addToCart(productId) {
  const product = appState.products.find((item) => item.id === productId);
  const existing = appState.cart.find((item) => item.id === productId);
  if (existing) {
    existing.quantity += 1;
  } else {
    appState.cart.push({ ...product, quantity: 1 });
  }
  storage.save('bamyLuxeCart', appState.cart);
  renderPage();
  showSection('cart-section');
  selectNav('cart-section');
}

function renderPage() {
  if (!appState.user) return;
  selectors.welcomeName.textContent = sanitizeName(appState.user.name);
  selectors.welcomeLocation.textContent = appState.user.location?.label
    ? `Location: ${appState.user.location.label}`
    : 'Location not selected yet. Open Account to choose your area.';
  selectors.accountName.value = appState.user.name || '';
  selectors.accountEmail.value = appState.user.email || '';
  selectors.accountPhone.value = appState.user.phone || '';
  selectors.accountAge.value = appState.user.age || '';
  selectors.accountAddress.value = appState.user.address || '';
  selectors.ordersCount.textContent = appState.orders.length;
  selectors.cartCount.textContent = appState.cart.reduce((sum, item) => sum + item.quantity, 0);
  selectors.preferredCategory.textContent = calculatePreferredCategory();
  renderCart();
  renderOrders();
  renderLocationPanel();
}

function sanitizeName(value) {
  return value ? value.replace(/[^a-zA-Z\s]/g, '') : 'Guest';
}

function calculatePreferredCategory() {
  if (appState.orders.length === 0) return 'Luxury';
  const categoryCount = appState.orders.flatMap((order) => order.items.map((item) => item.category))
    .reduce((acc, category) => {
      acc[category] = (acc[category] || 0) + 1;
      return acc;
    }, {});
  return Object.entries(categoryCount).sort((a, b) => b[1] - a[1])[0][0] || 'Luxury';
}

function renderCart() {
  if (!appState.cart.length) {
    selectors.cartList.innerHTML = `<div class="warm-panel"><h3>Your cart is empty</h3><p>Browse the luxury collection and add items to begin your order.</p></div>`;
    selectors.cartSubtotal.textContent = '$0.00';
    selectors.cartTotal.textContent = '$0.00';
    return;
  }
  selectors.cartList.innerHTML = appState.cart.map((item) => {
    return `
      <article class="cart-item">
        <div class="cart-item-image" style="background-image:url('${item.image}')"></div>
        <div class="cart-item-content">
          <h4>${item.name}</h4>
          <p class="product-meta"><span>${item.category}</span><span>${item.quantity} x $${item.price.toFixed(2)}</span></p>
          <div class="cart-item-actions">
            <span><strong>$${(item.price * item.quantity).toFixed(2)}</strong></span>
            <button class="cart-item-remove" type="button" onclick="removeFromCart('${item.id}')">Remove</button>
          </div>
        </div>
      </article>
    `;
  }).join('');
  const subtotal = appState.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  selectors.cartSubtotal.textContent = `$${subtotal.toFixed(2)}`;
  selectors.cartTotal.textContent = `$${subtotal.toFixed(2)}`;
}

function removeFromCart(productId) {
  appState.cart = appState.cart.filter((item) => item.id !== productId);
  storage.save('bamyLuxeCart', appState.cart);
  renderPage();
}

function handleCheckout() {
  if (!appState.cart.length) {
    alert('Add a few items to your cart before checking out.');
    return;
  }
  const order = {
    id: `ORD-${Date.now()}`,
    createdAt: new Date().toISOString(),
    status: 'Delivered',
    total: appState.cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    items: appState.cart.map((item) => ({
      id: item.id,
      name: item.name,
      category: item.category,
      quantity: item.quantity,
      price: item.price,
      image: item.image
    }))
  };
  appState.orders.unshift(order);
  appState.cart = [];
  storage.save('bamyLuxeOrders', appState.orders);
  storage.save('bamyLuxeCart', appState.cart);
  renderPage();
  showSection('orders-section');
  selectNav('orders-section');
  alert('Checkout complete! Your order has been added to order history.');
}

function renderOrders() {
  if (!appState.orders.length) {
    selectors.ordersList.innerHTML = `<div class="warm-panel"><h3>No orders yet</h3><p>Your completed purchases will appear here after checkout.</p></div>`;
    return;
  }
  selectors.ordersList.innerHTML = appState.orders.map((order) => {
    return `
      <article class="order-card warm-panel">
        <div class="order-card-header">
          <div>
            <h3>Order ${order.id}</h3>
            <p>${new Date(order.createdAt).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}</p>
          </div>
          <span class="status-pill">${order.status}</span>
        </div>
        <div class="order-item-list">
          ${order.items.map((item) => `
            <div class="order-item-meta">
              <span>${item.name} x${item.quantity}</span>
              <span>$${(item.price * item.quantity).toFixed(2)}</span>
            </div>
          `).join('')}
        </div>
        <div class="summary-row total-row">
          <span>Order total</span>
          <strong>$${order.total.toFixed(2)}</strong>
        </div>
      </article>
    `;
  }).join('');
}

function handleAccountSave(event) {
  event.preventDefault();
  appState.user = {
    ...appState.user,
    name: selectors.accountName.value.trim() || appState.user.name,
    email: selectors.accountEmail.value.trim() || appState.user.email,
    phone: selectors.accountPhone.value.trim(),
    age: selectors.accountAge.value.trim(),
    address: selectors.accountAddress.value.trim()
  };
  storage.save('bamyLuxeUser', appState.user);
  alert('Profile saved successfully.');
  renderPage();
}

window.addEventListener('DOMContentLoaded', init);
window.handleLogin = handleLogin;
window.loginFromButton = loginFromButton;
