/**
 * Horizon Mini Order Management System (OMS)
 * Core Application Engine
 */

// ==========================================
// 1. STATE & DATA SCHEMAS
// ==========================================

const state = {
  products: [],
  orders: [],
  cart: [],
  coupon: null,
  activeView: 'dashboard-view',
  productPagination: { currentPage: 1, limit: 10 },
  orderPagination: { currentPage: 1, limit: 10 }
};

// Available Coupons
const COUPONS = {
  'WELCOME10': 0.10, // 10% Off
  'SUPER30': 0.30,   // 30% Off
  'FLAT50': 0.50     // 50% Off
};

// Seed Products Database if empty
const DEFAULT_PRODUCTS = [
  { id: 'PROD-1001', name: 'iPhone 15 Pro', category: 'Electronics', price: 999.00, stock: 8, createdAt: new Date(Date.now() - 5*86400000).toISOString() },
  { id: 'PROD-1002', name: 'AirPods Pro 2', category: 'Electronics', price: 249.00, stock: 3, createdAt: new Date(Date.now() - 4*86400000).toISOString() },
  { id: 'PROD-1003', name: 'Ultra-light Running Shoes', category: 'Apparel', price: 120.00, stock: 15, createdAt: new Date(Date.now() - 3*86400000).toISOString() },
  { id: 'PROD-1004', name: 'Ergonomic Office Chair', category: 'Home & Kitchen', price: 349.00, stock: 4, createdAt: new Date(Date.now() - 2*86400000).toISOString() },
  { id: 'PROD-1005', name: 'Premium Leather Wallet', category: 'Apparel', price: 79.99, stock: 25, createdAt: new Date(Date.now() - 1*86400000).toISOString() },
  { id: 'PROD-1006', name: 'Smart Coffee Mug', category: 'Home & Kitchen', price: 129.50, stock: 0, createdAt: new Date(Date.now() - 6*86400000).toISOString() },
  { id: 'PROD-1007', name: 'Sci-Fi Novel: Dark Universe', category: 'Books', price: 14.95, stock: 50, createdAt: new Date(Date.now() - 7*86400000).toISOString() },
  { id: 'PROD-1008', name: 'Carbon Fiber Bike Frame', category: 'Fitness & Outdoors', price: 1299.00, stock: 2, createdAt: new Date(Date.now() - 8*86400000).toISOString() }
];

// Seed Orders Database if empty
const DEFAULT_ORDERS = [
  {
    id: 'ORD-1001',
    customerName: 'John Doe',
    items: [
      { productId: 'PROD-1001', name: 'iPhone 15 Pro', price: 999.00, quantity: 1 },
      { productId: 'PROD-1003', name: 'Ultra-light Running Shoes', price: 120.00, quantity: 2 }
    ],
    subtotal: 1239.00,
    tax: 99.12,
    discount: 0,
    total: 1338.12,
    status: 'Completed',
    createdAt: new Date(Date.now() - 3*86400000).toISOString()
  },
  {
    id: 'ORD-1002',
    customerName: 'Jane Smith',
    items: [
      { productId: 'PROD-1002', name: 'AirPods Pro 2', price: 249.00, quantity: 1 },
      { productId: 'PROD-1005', name: 'Premium Leather Wallet', price: 79.99, quantity: 2 }
    ],
    subtotal: 408.98,
    tax: 32.72,
    discount: 40.90,
    total: 400.80,
    status: 'Processing',
    createdAt: new Date(Date.now() - 1*86400000).toISOString()
  },
  {
    id: 'ORD-1003',
    customerName: 'Alex Johnson',
    items: [
      { productId: 'PROD-1004', name: 'Ergonomic Office Chair', price: 349.00, quantity: 1 }
    ],
    subtotal: 349.00,
    tax: 27.92,
    discount: 0,
    total: 376.92,
    status: 'Pending',
    createdAt: new Date(Date.now()).toISOString()
  }
];

// Load Database from LocalStorage
function initDatabase() {
  const cachedProducts = localStorage.getItem('oms_products');
  const cachedOrders = localStorage.getItem('oms_orders');

  if (cachedProducts) {
    state.products = JSON.parse(cachedProducts);
  } else {
    state.products = [...DEFAULT_PRODUCTS];
    localStorage.setItem('oms_products', JSON.stringify(state.products));
  }

  if (cachedOrders) {
    state.orders = JSON.parse(cachedOrders);
  } else {
    state.orders = [...DEFAULT_ORDERS];
    localStorage.setItem('oms_orders', JSON.stringify(state.orders));
  }
}

function syncProductsStorage() {
  localStorage.setItem('oms_products', JSON.stringify(state.products));
}

function syncOrdersStorage() {
  localStorage.setItem('oms_orders', JSON.stringify(state.orders));
}

// ==========================================
// 2. TOAST ALERTS & UTILITIES
// ==========================================

function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  // Custom Icon based on type
  let iconSvg = '';
  if (type === 'success') {
    iconSvg = `<svg viewBox="0 0 24 24" style="stroke: #10b981;"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
  } else if (type === 'warning') {
    iconSvg = `<svg viewBox="0 0 24 24" style="stroke: #f59e0b;"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`;
  } else {
    iconSvg = `<svg viewBox="0 0 24 24" style="stroke: #ef4444;"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>`;
  }

  toast.innerHTML = `
    ${iconSvg}
    <span class="toast-message">${message}</span>
    <button class="toast-close">
      <svg viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
    </button>
  `;

  container.appendChild(toast);
  
  // Trigger transition
  setTimeout(() => toast.classList.add('show'), 50);

  // Auto Dismiss
  const dismissTimer = setTimeout(() => dismissToast(toast), 4000);

  // Manual Dismiss on close click
  toast.querySelector('.toast-close').addEventListener('click', () => {
    clearTimeout(dismissTimer);
    dismissToast(toast);
  });
}

function dismissToast(toast) {
  toast.classList.remove('show');
  toast.addEventListener('transitionend', () => toast.remove());
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
}

function formatDate(isoString) {
  const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
  return new Date(isoString).toLocaleDateString('en-US', options);
}

function getProductEmoji(category) {
  switch (category) {
    case 'Electronics': return '💻';
    case 'Apparel': return '👕';
    case 'Home & Kitchen': return '🍳';
    case 'Books': return '📚';
    case 'Fitness & Outdoors': return '🚴';
    default: return '📦';
  }
}

// ==========================================
// 3. SINGLE PAGE ROUTER
// ==========================================

function initNavigation() {
  const navItems = document.querySelectorAll('.nav-item');
  const viewSections = document.querySelectorAll('.view-section');
  const viewTitle = document.getElementById('viewTitle');
  const mobileToggle = document.getElementById('mobileToggle');
  const sidebar = document.getElementById('sidebar');
  const sidebarOverlay = document.getElementById('sidebarOverlay');

  navItems.forEach(item => {
    item.addEventListener('click', () => {
      const target = item.getAttribute('data-target');
      
      // Toggle sidebar active indicator
      navItems.forEach(n => n.classList.remove('active'));
      item.classList.add('active');

      // Toggle views
      viewSections.forEach(section => {
        section.classList.remove('active');
        if (section.id === target) {
          section.classList.add('active');
        }
      });

      // Update Top Header titles dynamically
      switch (target) {
        case 'dashboard-view':
          viewTitle.textContent = 'Dashboard Overview';
          renderDashboard();
          break;
        case 'products-view':
          viewTitle.textContent = 'Products Inventory';
          renderProductsTable();
          break;
        case 'new-order-view':
          viewTitle.textContent = 'Order Catalog & Checkout';
          renderCatalogGrid();
          renderCartList();
          break;
        case 'orders-view':
          viewTitle.textContent = 'Orders Registry';
          renderOrdersTable();
          break;
      }

      // Close mobile side drawer
      sidebar.classList.remove('active');
      sidebarOverlay.classList.remove('active');
      state.activeView = target;
    });
  });

  // Mobile Drawer Toggle
  if (mobileToggle) {
    mobileToggle.addEventListener('click', () => {
      sidebar.classList.add('active');
      sidebarOverlay.classList.add('active');
    });
  }

  if (sidebarOverlay) {
    sidebarOverlay.addEventListener('click', () => {
      sidebar.classList.remove('active');
      sidebarOverlay.classList.remove('active');
    });
  }

  // Update Dynamic Header Date
  const dateDisplay = document.getElementById('currentDateDisplay');
  if (dateDisplay) {
    const today = new Date();
    dateDisplay.textContent = today.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  }
}

// ==========================================
// 4. DASHBOARD RENDER & DATA math
// ==========================================

function renderDashboard() {
  // Counters calculation
  const totalProducts = state.products.length;
  
  // Categorization counting
  const categories = [...new Set(state.products.map(p => p.category))];
  const totalCategories = categories.length;

  const totalOrders = state.orders.length;
  const pendingOrders = state.orders.filter(o => o.status === 'Pending' || o.status === 'Processing').length;

  const completedOrders = state.orders.filter(o => o.status === 'Completed');
  const revenue = completedOrders.reduce((sum, order) => sum + order.total, 0);

  const lowStockCount = state.products.filter(p => p.stock < 5).length;

  // DOM Updates
  document.getElementById('kpiTotalProducts').textContent = totalProducts;
  document.getElementById('kpiProductsBreakdown').textContent = `${totalCategories} categories registered`;

  document.getElementById('kpiTotalOrders').textContent = totalOrders;
  document.getElementById('kpiOrdersPending').textContent = `${pendingOrders} active processing`;

  document.getElementById('kpiTotalRevenue').textContent = formatCurrency(revenue);

  const lowStockValEl = document.getElementById('kpiLowStockCount');
  lowStockValEl.textContent = lowStockCount;

  // Pulse Low Stock Stat Card if warning count exists
  const lowStockCard = document.getElementById('kpiLowStockCard');
  if (lowStockCount > 0) {
    lowStockCard.classList.add('pulse-warning');
  } else {
    lowStockCard.classList.remove('pulse-warning');
  }

  renderLowStockList();
  drawAnalyticsChart();
}

function renderLowStockList() {
  const container = document.getElementById('lowStockItemsList');
  if (!container) return;

  // Filter low stock (< 5) and sort ascending by stock
  const lowStockProducts = state.products
    .filter(p => p.stock < 5)
    .sort((a, b) => a.stock - b.stock);

  if (lowStockProducts.length === 0) {
    container.innerHTML = `
      <div class="empty-state" style="height: 100%; min-height: 200px;">
        <svg viewBox="0 0 24 24" style="stroke: var(--success);"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 14 14"></polyline></svg>
        <p class="text-success" style="font-weight: 600;">All Items In Healthy Supply!</p>
        <span style="font-size:0.75rem; color:var(--text-muted);">No products are under the warning threshold of 5 units.</span>
      </div>
    `;
    return;
  }

  container.innerHTML = lowStockProducts.map(p => {
    // Percent calculation out of 5 for safety representation
    const percentage = Math.min((p.stock / 5) * 100, 100);
    const progressColor = p.stock === 0 ? 'var(--danger)' : 'var(--warning)';
    const stockText = p.stock === 0 ? 'OUT OF STOCK' : `${p.stock} Left`;
    const stockClass = p.stock === 0 ? 'stock-out' : 'stock-low';

    return `
      <div class="low-stock-item">
        <div class="low-stock-info">
          <span class="low-stock-name">${p.name}</span>
          <div class="low-stock-prog-wrapper">
            <div class="low-stock-bar-bg">
              <div class="low-stock-bar-fill" style="width: ${percentage}%; background: ${progressColor};"></div>
            </div>
            <span class="low-stock-perc">${p.stock}/5</span>
          </div>
        </div>
        <span class="badge-stock ${stockClass}" style="padding: 0.25rem 0.5rem; font-size:0.7rem;">${stockText}</span>
      </div>
    `;
  }).join('');
}

// Draw dynamic dashboard chart using pure SVG paths and data coordinates
function drawAnalyticsChart() {
  const chartSvg = document.getElementById('revenueSvgChart');
  const gridLinesGroup = document.getElementById('chartGridLines');
  const linePath = document.getElementById('chartLinePath');
  const fillPath = document.getElementById('chartFillPath');
  const pointsGroup = document.getElementById('chartPointsGroup');

  if (!chartSvg || !linePath || !fillPath || !pointsGroup) return;

  // Filter completed or processing orders for trends (max last 7)
  const chartOrders = [...state.orders]
    .filter(o => o.status !== 'Cancelled')
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
    .slice(-7);

  if (chartOrders.length === 0) {
    gridLinesGroup.innerHTML = '';
    pointsGroup.innerHTML = '';
    linePath.setAttribute('d', '');
    fillPath.setAttribute('d', 'M 0 240 L 600 240 Z');
    return;
  }

  const maxTotal = Math.max(...chartOrders.map(o => o.total), 100); // Guard divide by 0
  const width = 600;
  const height = 240;
  const paddingX = 50;
  const paddingY = 40;

  // Clean elements
  gridLinesGroup.innerHTML = '';
  pointsGroup.innerHTML = '';

  // Draw Gridlines
  const gridCount = 4;
  for (let i = 0; i <= gridCount; i++) {
    const yVal = paddingY + ((height - 2 * paddingY) / gridCount) * i;
    const priceText = formatCurrency((maxTotal / gridCount) * (gridCount - i));
    
    // Draw SVG Line
    gridLinesGroup.innerHTML += `
      <line class="svg-grid-line" x1="${paddingX}" y1="${yVal}" x2="${width - paddingX}" y2="${yVal}"></line>
      <text x="${paddingX - 10}" y="${yVal + 4}" fill="var(--text-muted)" font-size="9" text-anchor="end">${priceText}</text>
    `;
  }

  // Calculate coordinates mapping (X, Y)
  const points = chartOrders.map((order, index) => {
    const xCoord = paddingX + ((width - 2 * paddingX) / Math.max(chartOrders.length - 1, 1)) * index;
    const yPercent = (order.total / maxTotal);
    const yCoord = height - paddingY - (yPercent * (height - 2 * paddingY));
    return { x: xCoord, y: yCoord, raw: order };
  });

  // Generate SVG path string
  let pathD = `M ${points[0].x} ${points[0].y}`;
  let fillD = `M ${points[0].x} ${height - paddingY} L ${points[0].x} ${points[0].y}`;

  for (let i = 1; i < points.length; i++) {
    pathD += ` L ${points[i].x} ${points[i].y}`;
    fillD += ` L ${points[i].x} ${points[i].y}`;
  }

  fillD += ` L ${points[points.length - 1].x} ${height - paddingY} Z`;

  linePath.setAttribute('d', pathD);
  fillPath.setAttribute('d', fillD);

  // Draw circles for each point & activate tooltip listener
  const tooltip = document.getElementById('chartTooltip');

  points.forEach(pt => {
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', pt.x);
    circle.setAttribute('cy', pt.y);
    circle.setAttribute('r', '5');
    circle.setAttribute('class', 'chart-point');

    circle.addEventListener('mousemove', (e) => {
      const rect = chartSvg.getBoundingClientRect();
      const relativeX = e.clientX - rect.left;
      const relativeY = e.clientY - rect.top;

      tooltip.style.left = `${relativeX + 15}px`;
      tooltip.style.top = `${relativeY - 45}px`;
      tooltip.style.opacity = '1';
      tooltip.innerHTML = `
        <div style="font-weight:700; color:#c7d2fe; margin-bottom:2px;">${pt.raw.id}</div>
        <div style="color:var(--text-secondary); font-size: 0.75rem;">Customer: ${pt.raw.customerName}</div>
        <div style="font-weight:800; margin-top:2px;">Total: ${formatCurrency(pt.raw.total)}</div>
      `;
    });

    circle.addEventListener('mouseleave', () => {
      tooltip.style.opacity = '0';
    });

    // Let double click open Order Detail Invoice directly!
    circle.addEventListener('click', () => {
      openOrderDetailModal(pt.raw.id);
    });

    pointsGroup.appendChild(circle);
  });
}

// ==========================================
// 5. PRODUCT MODULE LOGIC (CRUD)
// ==========================================

let filteredProducts = [];
let deleteTargetProductId = null;

function renderProductsTable() {
  const tableBody = document.getElementById('productsTableBody');
  const searchInput = document.getElementById('productSearch').value.toLowerCase().trim();
  const categoryFilter = document.getElementById('productCategoryFilter').value;

  if (!tableBody) return;

  // Filter lists based on inputs
  filteredProducts = state.products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchInput) || p.id.toLowerCase().includes(searchInput) || p.category.toLowerCase().includes(searchInput);
    const matchesCategory = categoryFilter === 'All' || p.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  // Calculate Pagination offsets
  const total = filteredProducts.length;
  const limit = state.productPagination.limit;
  const maxPages = Math.max(Math.ceil(total / limit), 1);
  
  if (state.productPagination.currentPage > maxPages) {
    state.productPagination.currentPage = maxPages;
  }
  
  const startIndex = (state.productPagination.currentPage - 1) * limit;
  const endIndex = Math.min(startIndex + limit, total);
  
  const displayProducts = filteredProducts.slice(startIndex, endIndex);

  // Sync entries showing footer
  document.getElementById('productShowingText').textContent = total > 0 
    ? `Showing ${startIndex + 1} to ${endIndex} of ${total} entries` 
    : 'Showing 0 of 0 entries';

  renderProductPaginationControls(maxPages);

  if (displayProducts.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="6">
          <div class="empty-state">
            <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><line x1="8" y1="12" x2="16" y2="12"></line></svg>
            <p>No products match your search/filter criteria.</p>
          </div>
        </td>
      </tr>
    `;
    return;
  }

  tableBody.innerHTML = displayProducts.map(p => {
    let stockBadgeClass = 'stock-in';
    let stockBadgeText = 'In Stock';
    
    if (p.stock === 0) {
      stockBadgeClass = 'stock-out';
      stockBadgeText = 'Out of Stock';
    } else if (p.stock < 5) {
      stockBadgeClass = 'stock-low';
      stockBadgeText = 'Low Stock';
    }

    const emoji = getProductEmoji(p.category);

    return `
      <tr>
        <td>
          <div class="td-product">
            <div class="prod-thumbnail">${emoji}</div>
            <div class="prod-details">
              <span class="prod-name">${p.name}</span>
              <span class="prod-id">${p.id}</span>
            </div>
          </div>
        </td>
        <td><span class="badge-category">${p.category}</span></td>
        <td style="text-align: right; font-weight:700; color:#ffffff;">${formatCurrency(p.price)}</td>
        <td style="text-align: center;">
          <span class="badge-stock ${stockBadgeClass}">${stockBadgeText}</span>
        </td>
        <td style="text-align: right; font-weight: 600; padding-right: 2rem; color: ${p.stock < 5 ? '#f87171' : 'var(--text-primary)'};">
          ${p.stock} units
        </td>
        <td style="text-align: right; padding-right: 1.5rem;">
          <div class="actions-cell" style="justify-content: flex-end;">
            <button class="btn-icon btn-icon-edit" onclick="openEditProductModal('${p.id}')" title="Edit Product">
              <svg viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
            </button>
            <button class="btn-icon btn-icon-delete" onclick="triggerDeleteProduct('${p.id}')" title="Delete Product">
              <svg viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function renderProductPaginationControls(maxPages) {
  const container = document.getElementById('productPaginationContainer');
  if (!container) return;

  let btnHtml = '';
  // Prev button
  btnHtml += `
    <button class="btn btn-outline" style="padding: 0.4rem 0.8rem; font-size:0.78rem;" 
      ${state.productPagination.currentPage === 1 ? 'disabled' : ''} 
      onclick="changeProductPage(${state.productPagination.currentPage - 1})">
      Previous
    </button>
  `;

  // Page Numbers
  for (let i = 1; i <= maxPages; i++) {
    btnHtml += `
      <button class="btn ${state.productPagination.currentPage === i ? 'btn-primary' : 'btn-outline'}" 
        style="padding: 0.4rem 0.8rem; min-width:32px; font-size:0.78rem;" 
        onclick="changeProductPage(${i})">
        ${i}
      </button>
    `;
  }

  // Next button
  btnHtml += `
    <button class="btn btn-outline" style="padding: 0.4rem 0.8rem; font-size:0.78rem;" 
      ${state.productPagination.currentPage === maxPages ? 'disabled' : ''} 
      onclick="changeProductPage(${state.productPagination.currentPage + 1})">
      Next
    </button>
  `;

  container.innerHTML = btnHtml;
}

window.changeProductPage = function(page) {
  state.productPagination.currentPage = page;
  renderProductsTable();
};

// Seeding categories dynamically in dropdown filters
function initCategoryDropdowns() {
  const productFilter = document.getElementById('productCategoryFilter');
  const catalogFilter = document.getElementById('catalogCategoryFilter');
  
  if (!productFilter || !catalogFilter) return;

  const categories = ['Electronics', 'Apparel', 'Home & Kitchen', 'Books', 'Fitness & Outdoors', 'Other'];
  
  // Clean additions
  productFilter.innerHTML = '<option value="All">All Categories</option>';
  catalogFilter.innerHTML = '<option value="All">All Categories</option>';

  categories.forEach(cat => {
    productFilter.innerHTML += `<option value="${cat}">${cat}</option>`;
    catalogFilter.innerHTML += `<option value="${cat}">${cat}</option>`;
  });
}

// Modal open triggers
function openAddProductModal() {
  const modal = document.getElementById('productModalOverlay');
  const form = document.getElementById('productForm');
  
  document.getElementById('productModalTitle').textContent = 'Add New Product';
  document.getElementById('productModalSubtitle').textContent = 'Fill out details below to register a product into inventory.';
  document.getElementById('saveProductFormBtn').textContent = 'Create Product';
  
  form.reset();
  document.getElementById('productFormId').value = '';
  
  modal.classList.add('active');
}

window.openEditProductModal = function(productId) {
  const modal = document.getElementById('productModalOverlay');
  const product = state.products.find(p => p.id === productId);
  if (!product) return;

  document.getElementById('productModalTitle').textContent = 'Edit Product Details';
  document.getElementById('productModalSubtitle').textContent = `Updating registry details for ${product.id}.`;
  document.getElementById('saveProductFormBtn').textContent = 'Save Changes';
  
  document.getElementById('productFormId').value = product.id;
  document.getElementById('productFormName').value = product.name;
  document.getElementById('productFormCategory').value = product.category;
  document.getElementById('productFormPrice').value = product.price;
  document.getElementById('productFormStock').value = product.stock;

  modal.classList.add('active');
};

function handleProductFormSubmit() {
  const id = document.getElementById('productFormId').value;
  const name = document.getElementById('productFormName').value.trim();
  const category = document.getElementById('productFormCategory').value;
  const price = parseFloat(document.getElementById('productFormPrice').value);
  const stock = parseInt(document.getElementById('productFormStock').value);

  if (!name || !category || isNaN(price) || isNaN(stock)) {
    showToast('Please fill out all required fields properly.', 'danger');
    return;
  }

  if (id) {
    // Edit flow
    const index = state.products.findIndex(p => p.id === id);
    if (index === -1) return;

    state.products[index] = {
      ...state.products[index],
      name,
      category,
      price,
      stock
    };
    
    syncProductsStorage();
    showToast(`Product ${id} updated successfully!`);
  } else {
    // Add flow
    const newId = `PROD-${Math.floor(1000 + Math.random() * 9000)}`;
    const newProduct = {
      id: newId,
      name,
      category,
      price,
      stock,
      createdAt: new Date().toISOString()
    };

    state.products.unshift(newProduct);
    syncProductsStorage();
    showToast(`New product ${newId} registered successfully!`);
  }

  // Reload Displays
  document.getElementById('productModalOverlay').classList.remove('active');
  renderProductsTable();
  renderDashboard();
}

window.triggerDeleteProduct = function(productId) {
  const deleteOverlay = document.getElementById('deleteConfirmOverlay');
  deleteTargetProductId = productId;
  deleteOverlay.classList.add('active');
};

function handleConfirmDelete() {
  if (!deleteTargetProductId) return;

  const productIndex = state.products.findIndex(p => p.id === deleteTargetProductId);
  if (productIndex !== -1) {
    state.products.splice(productIndex, 1);
    syncProductsStorage();
    showToast(`Product ${deleteTargetProductId} removed from registry.`, 'warning');
  }

  // Clear Cart items from deleted product
  state.cart = state.cart.filter(item => item.productId !== deleteTargetProductId);
  
  deleteTargetProductId = null;
  document.getElementById('deleteConfirmOverlay').classList.remove('active');
  renderProductsTable();
  renderDashboard();
}

// ==========================================
// 6. NEW ORDER (CART & CHECKOUT) FLOW
// ==========================================

function renderCatalogGrid() {
  const grid = document.getElementById('catalogGrid');
  const searchQuery = document.getElementById('catalogSearch').value.toLowerCase().trim();
  const categoryFilter = document.getElementById('catalogCategoryFilter').value;

  if (!grid) return;

  const availableCatalog = state.products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery) || p.category.toLowerCase().includes(searchQuery);
    const matchesCategory = categoryFilter === 'All' || p.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  if (availableCatalog.length === 0) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1; height: 300px;">
        <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><line x1="8" y1="12" x2="16" y2="12"></line></svg>
        <p>No products available in catalog catalog matching filters.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = availableCatalog.map(p => {
    let stockClass = 'stock-in';
    let stockText = 'In Stock';
    let disabledClass = '';

    if (p.stock === 0) {
      stockClass = 'stock-out';
      stockText = 'Out of Stock';
      disabledClass = 'out-of-stock';
    } else if (p.stock < 5) {
      stockClass = 'stock-low';
      stockText = `${p.stock} units`;
    }

    const emoji = getProductEmoji(p.category);

    return `
      <div class="catalog-card ${disabledClass}" onclick="addToCart('${p.id}')">
        <div class="catalog-emoji">${emoji}</div>
        <div class="catalog-title">${p.name}</div>
        <div style="font-size:0.72rem; color:var(--text-muted); text-transform:uppercase;">${p.category}</div>
        <div class="catalog-price-stock">
          <span class="catalog-price">${formatCurrency(p.price)}</span>
          <span class="catalog-stock-pill badge-stock ${stockClass}">${stockText}</span>
        </div>
      </div>
    `;
  }).join('');
}

window.addToCart = function(productId) {
  const product = state.products.find(p => p.id === productId);
  if (!product) return;

  if (product.stock === 0) {
    showToast(`Sorry, ${product.name} is currently out of stock.`, 'danger');
    return;
  }

  const existingItemIndex = state.cart.findIndex(item => item.productId === productId);

  if (existingItemIndex !== -1) {
    const currentQty = state.cart[existingItemIndex].quantity;
    
    // Prevent ordering more than available stock!
    if (currentQty >= product.stock) {
      showToast(`Cannot add more. Limit of ${product.stock} units reached.`, 'warning');
      return;
    }
    
    state.cart[existingItemIndex].quantity += 1;
  } else {
    state.cart.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity: 1
    });
  }

  showToast(`${product.name} added to cart.`);
  renderCartList();
};

function renderCartList() {
  const container = document.getElementById('cartItemsList');
  if (!container) return;

  if (state.cart.length === 0) {
    container.innerHTML = `
      <div class="empty-state" style="height: 180px;">
        <svg viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="10"></circle>
          <polyline points="12 6 12 12 16 14"></polyline>
        </svg>
        <p>Cart is currently empty.<br>Click items in the catalog to add them.</p>
      </div>
    `;
    updateOrderSummaryTotals();
    return;
  }

  container.innerHTML = state.cart.map(item => {
    const product = state.products.find(p => p.id === item.productId);
    const maxStock = product ? product.stock : 1;
    const isPlusDisabled = item.quantity >= maxStock ? 'disabled' : '';
    
    return `
      <div class="cart-item">
        <div class="cart-item-details">
          <span class="cart-item-name">${item.name}</span>
          <span class="cart-item-price">${formatCurrency(item.price)} each</span>
        </div>

        <!-- Increment Decrement inputs -->
        <div class="quantity-control">
          <button class="quantity-btn" onclick="updateCartQuantity('${item.productId}', ${item.quantity - 1})">-</button>
          <span class="quantity-val">${item.quantity}</span>
          <button class="quantity-btn" ${isPlusDisabled} onclick="updateCartQuantity('${item.productId}', ${item.quantity + 1})">+</button>
        </div>

        <span class="cart-item-subtotal">${formatCurrency(item.price * item.quantity)}</span>
        
        <button class="cart-item-remove" onclick="removeFromCart('${item.productId}')" title="Remove Item">
          <svg viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
        </button>
      </div>
    `;
  }).join('');

  updateOrderSummaryTotals();
}

window.updateCartQuantity = function(productId, newQty) {
  if (newQty <= 0) {
    removeFromCart(productId);
    return;
  }

  const product = state.products.find(p => p.id === productId);
  if (!product) return;

  const itemIndex = state.cart.findIndex(item => item.productId === productId);
  if (itemIndex === -1) return;

  // Prevent ordering more than available stock ceiling!
  if (newQty > product.stock) {
    showToast(`Sorry, only ${product.stock} items are available in stock.`, 'warning');
    state.cart[itemIndex].quantity = product.stock;
  } else {
    state.cart[itemIndex].quantity = newQty;
  }

  renderCartList();
};

window.removeFromCart = function(productId) {
  state.cart = state.cart.filter(item => item.productId !== productId);
  showToast('Product removed from cart.', 'warning');
  renderCartList();
};

function handleApplyCoupon() {
  const codeInput = document.getElementById('couponCode');
  const feedbackMsg = document.getElementById('couponFeedbackMessage');
  
  if (!codeInput || !feedbackMsg) return;
  
  const enteredCode = codeInput.value.trim().toUpperCase();

  if (!enteredCode) {
    state.coupon = null;
    feedbackMsg.style.display = 'none';
    updateOrderSummaryTotals();
    return;
  }

  if (COUPONS[enteredCode] !== undefined) {
    state.coupon = {
      code: enteredCode,
      percent: COUPONS[enteredCode]
    };
    feedbackMsg.style.display = 'block';
    feedbackMsg.className = 'text-success';
    feedbackMsg.textContent = `Promo code applied: ${state.coupon.percent * 100}% off!`;
    showToast(`Coupon code ${enteredCode} applied successfully.`);
  } else {
    state.coupon = null;
    feedbackMsg.style.display = 'block';
    feedbackMsg.className = 'text-danger';
    feedbackMsg.textContent = 'Invalid promo coupon code.';
    showToast('Invalid coupon code.', 'danger');
  }

  updateOrderSummaryTotals();
}

function updateOrderSummaryTotals() {
  const subtotalValEl = document.getElementById('summarySubtotal');
  const discountRow = document.getElementById('summaryDiscountRow');
  const discountValEl = document.getElementById('summaryDiscount');
  const taxValEl = document.getElementById('summaryTax');
  const totalValEl = document.getElementById('summaryTotal');

  if (!subtotalValEl || !totalValEl) return;

  const subtotal = state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  let discount = 0;
  if (state.coupon) {
    discount = subtotal * state.coupon.percent;
    discountRow.style.display = 'flex';
    discountValEl.textContent = `-${formatCurrency(discount)}`;
  } else {
    discountRow.style.display = 'none';
  }

  const taxableAmount = Math.max(subtotal - discount, 0);
  const taxRate = 0.08; // 8% Estimated Tax
  const tax = taxableAmount * taxRate;
  const grandTotal = taxableAmount + tax;

  subtotalValEl.textContent = formatCurrency(subtotal);
  taxValEl.textContent = formatCurrency(tax);
  totalValEl.textContent = formatCurrency(grandTotal);
}

function clearCart() {
  state.cart = [];
  state.coupon = null;
  
  const couponInput = document.getElementById('couponCode');
  const feedbackMsg = document.getElementById('couponFeedbackMessage');
  const customerInput = document.getElementById('customerName');

  if (couponInput) couponInput.value = '';
  if (feedbackMsg) feedbackMsg.style.display = 'none';
  if (customerInput) customerInput.value = '';

  renderCartList();
}

function handlePlaceOrder() {
  const customerName = document.getElementById('customerName').value.trim();
  
  if (state.cart.length === 0) {
    showToast('Cannot place order: Cart is empty.', 'danger');
    return;
  }

  if (!customerName) {
    showToast('Please provide customer name to place order.', 'danger');
    return;
  }

  // 1. Verify and deduct Stock levels
  let stockError = false;
  
  state.cart.forEach(item => {
    const productIndex = state.products.findIndex(p => p.id === item.productId);
    if (productIndex !== -1) {
      const dbProduct = state.products[productIndex];
      if (item.quantity > dbProduct.stock) {
        showToast(`Stock violation for ${item.name}. Available: ${dbProduct.stock}. Cart quantity: ${item.quantity}`, 'danger');
        stockError = true;
      }
    }
  });

  if (stockError) return;

  // Deduct quantities
  state.cart.forEach(item => {
    const productIndex = state.products.findIndex(p => p.id === item.productId);
    if (productIndex !== -1) {
      state.products[productIndex].stock -= item.quantity;
    }
  });

  // Calculate finance aggregates
  const subtotal = state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const discount = state.coupon ? (subtotal * state.coupon.percent) : 0;
  const tax = Math.max(subtotal - discount, 0) * 0.08;
  const grandTotal = Math.max(subtotal - discount, 0) + tax;

  // 2. Build Order object
  const newOrderId = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;
  const newOrder = {
    id: newOrderId,
    customerName,
    items: [...state.cart],
    subtotal,
    tax,
    discount,
    total: grandTotal,
    status: 'Pending',
    createdAt: new Date().toISOString()
  };

  // Pushing to state and local storage syncing
  state.orders.unshift(newOrder);
  syncOrdersStorage();
  syncProductsStorage();

  showToast(`Order ${newOrderId} successfully placed! Status: Pending.`, 'success');

  // Clean values
  clearCart();

  // Redirect to Orders History Registry
  setTimeout(() => {
    const orderTabTrigger = document.querySelector('[data-target="orders-view"]');
    if (orderTabTrigger) orderTabTrigger.click();
  }, 100);
}

// ==========================================
// 7. ORDERS LIST & TRACKING (INVOICES)
// ==========================================

let filteredOrders = [];

function renderOrdersTable() {
  const tableBody = document.getElementById('ordersTableBody');
  const searchInput = document.getElementById('orderSearch').value.toLowerCase().trim();
  const statusFilter = document.getElementById('orderStatusFilter').value;

  if (!tableBody) return;

  // Filter conditions
  filteredOrders = state.orders.filter(o => {
    const matchesSearch = o.customerName.toLowerCase().includes(searchInput) || o.id.toLowerCase().includes(searchInput);
    const matchesStatus = statusFilter === 'All' || o.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Pagination calculation
  const total = filteredOrders.length;
  const limit = state.orderPagination.limit;
  const maxPages = Math.max(Math.ceil(total / limit), 1);

  if (state.orderPagination.currentPage > maxPages) {
    state.orderPagination.currentPage = maxPages;
  }

  const startIndex = (state.orderPagination.currentPage - 1) * limit;
  const endIndex = Math.min(startIndex + limit, total);
  
  const displayOrders = filteredOrders.slice(startIndex, endIndex);

  document.getElementById('orderShowingText').textContent = total > 0
    ? `Showing ${startIndex + 1} to ${endIndex} of ${total} entries`
    : 'Showing 0 of 0 entries';

  renderOrderPaginationControls(maxPages);

  if (displayOrders.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="7">
          <div class="empty-state">
            <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><line x1="8" y1="12" x2="16" y2="12"></line></svg>
            <p>No orders matched your search filters.</p>
          </div>
        </td>
      </tr>
    `;
    return;
  }

  tableBody.innerHTML = displayOrders.map(o => {
    let statusClass = 'status-pending';
    if (o.status === 'Processing') statusClass = 'status-processing';
    else if (o.status === 'Completed') statusClass = 'status-completed';
    else if (o.status === 'Cancelled') statusClass = 'status-cancelled';

    const itemsCount = o.items.reduce((sum, item) => sum + item.quantity, 0);

    return `
      <tr>
        <td style="font-family: monospace; font-weight:700; color:#c7d2fe;">${o.id}</td>
        <td style="font-weight:600;">${o.customerName}</td>
        <td>${formatDate(o.createdAt)}</td>
        <td style="text-align: center; font-weight:500;">${itemsCount} items</td>
        <td style="text-align: right; font-weight:700; color:#ffffff;">${formatCurrency(o.total)}</td>
        <td style="text-align: center;">
          <span class="badge-status ${statusClass}">${o.status}</span>
        </td>
        <td style="text-align: right; padding-right: 1.5rem;">
          <div class="actions-cell" style="justify-content: flex-end;">
            <button class="btn btn-outline" style="padding: 0.4rem 0.85rem; font-size: 0.78rem;" onclick="openOrderDetailModal('${o.id}')">
              Manage Invoice
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function renderOrderPaginationControls(maxPages) {
  const container = document.getElementById('orderPaginationContainer');
  if (!container) return;

  let btnHtml = '';
  // Prev button
  btnHtml += `
    <button class="btn btn-outline" style="padding: 0.4rem 0.8rem; font-size:0.78rem;" 
      ${state.orderPagination.currentPage === 1 ? 'disabled' : ''} 
      onclick="changeOrderPage(${state.orderPagination.currentPage - 1})">
      Previous
    </button>
  `;

  // Page Numbers
  for (let i = 1; i <= maxPages; i++) {
    btnHtml += `
      <button class="btn ${state.orderPagination.currentPage === i ? 'btn-primary' : 'btn-outline'}" 
        style="padding: 0.4rem 0.8rem; min-width:32px; font-size:0.78rem;" 
        onclick="changeOrderPage(${i})">
        ${i}
      </button>
    `;
  }

  // Next button
  btnHtml += `
    <button class="btn btn-outline" style="padding: 0.4rem 0.8rem; font-size:0.78rem;" 
      ${state.orderPagination.currentPage === maxPages ? 'disabled' : ''} 
      onclick="changeOrderPage(${state.orderPagination.currentPage + 1})">
      Next
    </button>
  `;

  container.innerHTML = btnHtml;
}

window.changeOrderPage = function(page) {
  state.orderPagination.currentPage = page;
  renderOrdersTable();
};

let detailTargetOrderId = null;

window.openOrderDetailModal = function(orderId) {
  const order = state.orders.find(o => o.id === orderId);
  if (!order) return;

  detailTargetOrderId = orderId;

  // Set Details
  document.getElementById('invoiceOrderId').textContent = order.id;
  document.getElementById('invoiceDate').textContent = `Placed on ${formatDate(order.createdAt)}`;
  document.getElementById('invoiceCustomer').textContent = `Customer: ${order.customerName}`;

  // Set status pill badge
  const statusBadge = document.getElementById('invoiceStatusBadge');
  statusBadge.className = 'badge-status';
  let statusClass = 'status-pending';
  if (order.status === 'Processing') statusClass = 'status-processing';
  else if (order.status === 'Completed') statusClass = 'status-completed';
  else if (order.status === 'Cancelled') statusClass = 'status-cancelled';
  statusBadge.classList.add(statusClass);
  statusBadge.textContent = order.status;

  // Sync Dropdown admin selector
  const statusSelect = document.getElementById('invoiceStatusSelector');
  statusSelect.value = order.status;

  // Draw Invoice detail item rows
  const itemBody = document.getElementById('invoiceItemsTableBody');
  itemBody.innerHTML = order.items.map(item => `
    <tr>
      <td style="padding: 0.75rem 1rem;">
        <span style="font-weight:600; color:var(--text-primary);">${item.name}</span><br>
        <span style="font-size:0.7rem; color:var(--text-muted); font-family:monospace;">${item.productId}</span>
      </td>
      <td style="text-align: right; padding: 0.75rem 1rem;">${formatCurrency(item.price)}</td>
      <td style="text-align: center; padding: 0.75rem 1rem; font-weight:600;">${item.quantity}</td>
      <td style="text-align: right; padding: 0.75rem 1rem; font-weight:700; color:#ffffff;">${formatCurrency(item.price * item.quantity)}</td>
    </tr>
  `).join('');

  // Math summaries syncing
  document.getElementById('invoiceSubtotal').textContent = formatCurrency(order.subtotal);
  
  const discountRow = document.getElementById('invoiceDiscountRow');
  if (order.discount > 0) {
    discountRow.style.display = 'flex';
    document.getElementById('invoiceDiscount').textContent = `-${formatCurrency(order.discount)}`;
  } else {
    discountRow.style.display = 'none';
  }

  document.getElementById('invoiceTax').textContent = formatCurrency(order.tax);
  document.getElementById('invoiceTotal').textContent = formatCurrency(order.total);

  // Sync Stepper visual status trackers
  updateInvoiceStepperProgress(order.status);

  document.getElementById('orderDetailOverlay').classList.add('active');
};

function updateInvoiceStepperProgress(status) {
  const steps = ['Pending', 'Processing', 'Completed'];
  const trackerLine = document.getElementById('trackerProgressLine');
  
  // Clear styles
  document.querySelectorAll('.status-step').forEach(step => {
    step.className = 'status-step';
  });

  if (status === 'Cancelled') {
    // Visual Cancel styling across tracker
    trackerLine.style.width = '100%';
    trackerLine.style.background = 'var(--danger)';
    
    const pStep = document.getElementById('step-Pending');
    const prStep = document.getElementById('step-Processing');
    const cStep = document.getElementById('step-Completed');
    
    pStep.classList.add('cancelled');
    prStep.classList.add('cancelled');
    cStep.classList.add('cancelled');

    pStep.querySelector('.status-step-circle').textContent = '✗';
    prStep.querySelector('.status-step-circle').textContent = '✗';
    cStep.querySelector('.status-step-circle').textContent = '✗';
    return;
  }

  // Restore checks
  document.getElementById('step-Pending').querySelector('.status-step-circle').textContent = '1';
  document.getElementById('step-Processing').querySelector('.status-step-circle').textContent = '2';
  document.getElementById('step-Completed').querySelector('.status-step-circle').textContent = '3';
  trackerLine.style.background = 'var(--primary-gradient)';

  const activeIndex = steps.indexOf(status);
  
  steps.forEach((stepName, index) => {
    const el = document.getElementById(`step-${stepName}`);
    if (index < activeIndex) {
      el.classList.add('completed');
      el.querySelector('.status-step-circle').innerHTML = '✓';
    } else if (index === activeIndex) {
      el.classList.add('active');
    }
  });

  // Calculate width line percentage
  let widthPercent = 0;
  if (activeIndex === 1) widthPercent = 50;
  else if (activeIndex === 2) widthPercent = 100;
  trackerLine.style.width = `${widthPercent}%`;
}

function handleInvoiceStatusChange() {
  if (!detailTargetOrderId) return;

  const newStatus = document.getElementById('invoiceStatusSelector').value;
  const orderIndex = state.orders.findIndex(o => o.id === detailTargetOrderId);
  if (orderIndex === -1) return;

  const currentOrder = state.orders[orderIndex];
  const oldStatus = currentOrder.status;

  if (oldStatus === newStatus) return;

  // ===================================================
  // STOCKS MANAGEMENT AND TRANSACTION ROLLS
  // ===================================================

  // 1. Transaction Cancelled: RESTORE Product quantities!
  if (newStatus === 'Cancelled' && oldStatus !== 'Cancelled') {
    currentOrder.items.forEach(item => {
      const prodIndex = state.products.findIndex(p => p.id === item.productId);
      if (prodIndex !== -1) {
        state.products[prodIndex].stock += item.quantity;
      }
    });
    syncProductsStorage();
    showToast(`Order ${detailTargetOrderId} cancelled. Quantities restored back to inventory!`, 'warning');
  }

  // 2. Transaction transition AWAY from Cancelled: REDEDUCT stocks!
  if (oldStatus === 'Cancelled' && newStatus !== 'Cancelled') {
    let stockAvailable = true;
    
    // Check constraints first
    currentOrder.items.forEach(item => {
      const prodIndex = state.products.findIndex(p => p.id === item.productId);
      if (prodIndex !== -1) {
        if (state.products[prodIndex].stock < item.quantity) {
          stockAvailable = false;
        }
      }
    });

    if (!stockAvailable) {
      showToast(`Cannot restore order. Insufficient product stock quantities available in registry!`, 'danger');
      // Reset dropdown
      document.getElementById('invoiceStatusSelector').value = 'Cancelled';
      return;
    }

    // Deduct stock
    currentOrder.items.forEach(item => {
      const prodIndex = state.products.findIndex(p => p.id === item.productId);
      if (prodIndex !== -1) {
        state.products[prodIndex].stock -= item.quantity;
      }
    });
    
    syncProductsStorage();
    showToast(`Order ${detailTargetOrderId} restored from Cancellation status. Stock re-deducted!`, 'success');
  }

  // Apply state modification
  state.orders[orderIndex].status = newStatus;
  syncOrdersStorage();

  // Reload Displays
  openOrderDetailModal(detailTargetOrderId);
  renderOrdersTable();
  renderDashboard();
  
  showToast(`Order status updated to: ${newStatus}`, 'success');
}

// ==========================================
// 8. EVENT HANDLERS INTERACTIVE hooks
// ==========================================

function registerCoreEventHandlers() {
  // Category seeding
  initCategoryDropdowns();

  // Add Product modal button
  const addBtn = document.getElementById('openAddProductModalBtn');
  if (addBtn) addBtn.addEventListener('click', openAddProductModal);

  // Close Product modal buttons
  const closeBtn = document.getElementById('closeProductModalBtn');
  const cancelFormBtn = document.getElementById('cancelProductFormBtn');
  const prodOverlay = document.getElementById('productModalOverlay');
  
  const closeModalFunc = () => prodOverlay.classList.remove('active');
  if (closeBtn) closeBtn.addEventListener('click', closeModalFunc);
  if (cancelFormBtn) cancelFormBtn.addEventListener('click', closeModalFunc);

  // Submit Product Form
  const prodForm = document.getElementById('productForm');
  if (prodForm) prodForm.addEventListener('submit', handleProductFormSubmit);

  // Search & Filter event triggers (Products table)
  const prodSearchInput = document.getElementById('productSearch');
  const prodCatSelector = document.getElementById('productCategoryFilter');
  
  if (prodSearchInput) prodSearchInput.addEventListener('input', () => {
    state.productPagination.currentPage = 1;
    renderProductsTable();
  });
  if (prodCatSelector) prodCatSelector.addEventListener('change', () => {
    state.productPagination.currentPage = 1;
    renderProductsTable();
  });

  // Delete Confirm buttons
  const cancelDelBtn = document.getElementById('cancelDeleteBtn');
  const confirmDelBtn = document.getElementById('confirmDeleteBtn');
  const delOverlay = document.getElementById('deleteConfirmOverlay');

  if (cancelDelBtn) cancelDelBtn.addEventListener('click', () => {
    delOverlay.classList.remove('active');
    deleteTargetProductId = null;
  });
  if (confirmDelBtn) confirmDelBtn.addEventListener('click', handleConfirmDelete);

  // Search & Filter (Catalog Grid)
  const catalogSearchInput = document.getElementById('catalogSearch');
  const catalogCatSelector = document.getElementById('catalogCategoryFilter');

  if (catalogSearchInput) catalogSearchInput.addEventListener('input', renderCatalogGrid);
  if (catalogCatSelector) catalogCatSelector.addEventListener('change', renderCatalogGrid);

  // Apply Coupon button
  const applyCouponBtn = document.getElementById('applyCouponBtn');
  if (applyCouponBtn) applyCouponBtn.addEventListener('click', handleApplyCoupon);

  // Clear Cart button
  const clearCartBtnEl = document.getElementById('clearCartBtn');
  if (clearCartBtnEl) clearCartBtnEl.addEventListener('click', clearCart);

  // Place Order button
  const placeOrderBtn = document.getElementById('placeOrderBtn');
  if (placeOrderBtn) placeOrderBtn.addEventListener('click', handlePlaceOrder);

  // Search & Filter (Orders History)
  const orderSearchInput = document.getElementById('orderSearch');
  const orderStatusSelector = document.getElementById('orderStatusFilter');

  if (orderSearchInput) orderSearchInput.addEventListener('input', () => {
    state.orderPagination.currentPage = 1;
    renderOrdersTable();
  });
  if (orderStatusSelector) orderStatusSelector.addEventListener('change', () => {
    state.orderPagination.currentPage = 1;
    renderOrdersTable();
  });

  // Order Detail Overlay Close buttons
  const closeInvBtn = document.getElementById('closeOrderDetailBtn');
  const closeInvoiceBtnEl = document.getElementById('closeInvoiceBtn');
  const invOverlay = document.getElementById('orderDetailOverlay');

  const closeInvModalFunc = () => {
    invOverlay.classList.remove('active');
    detailTargetOrderId = null;
  };
  if (closeInvBtn) closeInvBtn.addEventListener('click', closeInvModalFunc);
  if (closeInvoiceBtnEl) closeInvoiceBtnEl.addEventListener('click', closeInvModalFunc);

  // Status Change Administrator selector dropdown
  const adminStatusSelector = document.getElementById('invoiceStatusSelector');
  if (adminStatusSelector) adminStatusSelector.addEventListener('change', handleInvoiceStatusChange);
}

// ==========================================
// 9. ON LOAD INITIALIZATION
// ==========================================

window.addEventListener('DOMContentLoaded', () => {
  initDatabase();
  initNavigation();
  registerCoreEventHandlers();

  // Run initial dashboard display
  renderDashboard();
});
