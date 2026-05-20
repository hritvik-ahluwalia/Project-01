import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Package, ShoppingCart, FileText } from 'lucide-react';
import Dashboard from './components/Dashboard';
import Products from './components/Products';
import NewOrder from './components/NewOrder';
import OrdersHistory from './components/OrdersHistory';

const API_URL = 'http://localhost:5000/api';

function AppContent() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const location = useLocation();
  const [toast, setToast] = useState(null);

  const fetchData = async () => {
    try {
      const pRes = await axios.get(`${API_URL}/products`);
      const oRes = await axios.get(`${API_URL}/orders`);
      setProducts(pRes.data);
      setOrders(oRes.data);
    } catch (err) {
      showToast('Error fetching data from server.', 'danger');
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const getTitle = () => {
    switch (location.pathname) {
      case '/': return 'Dashboard Overview';
      case '/products': return 'Products Inventory';
      case '/new-order': return 'Order Catalog & Checkout';
      case '/orders': return 'Orders Registry';
      default: return 'Mini OMS';
    }
  };

  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="logo-container">
          <div className="logo-icon"><Package color="white" size={22} /></div>
          <span className="logo-text">Horizon</span>
        </div>
        <nav className="sidebar-nav">
          <Link to="/" className={`nav-item ${location.pathname === '/' ? 'active' : ''}`}><LayoutDashboard size={20} /> Dashboard</Link>
          <Link to="/products" className={`nav-item ${location.pathname === '/products' ? 'active' : ''}`}><Package size={20} /> Products</Link>
          <Link to="/new-order" className={`nav-item ${location.pathname === '/new-order' ? 'active' : ''}`}><ShoppingCart size={20} /> New Order</Link>
          <Link to="/orders" className={`nav-item ${location.pathname === '/orders' ? 'active' : ''}`}><FileText size={20} /> Orders History</Link>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="main-header">
          <div className="header-title"><h1>{getTitle()}</h1></div>
          <div className="header-actions">
             <div className="header-date">{new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</div>
          </div>
        </header>

        <div className="content-wrapper">
          <Routes>
            <Route path="/" element={<Dashboard products={products} orders={orders} />} />
            <Route path="/products" element={<Products products={products} refresh={fetchData} showToast={showToast} apiUrl={API_URL} />} />
            <Route path="/new-order" element={<NewOrder products={products} refresh={fetchData} showToast={showToast} apiUrl={API_URL} />} />
            <Route path="/orders" element={<OrdersHistory orders={orders} products={products} refresh={fetchData} showToast={showToast} apiUrl={API_URL} />} />
          </Routes>
        </div>
      </main>

      {/* Toast Notification Overlay */}
      {toast && (
        <div className="toast-container" style={{ display: 'flex', position: 'fixed', bottom: '2rem', right: '2rem', zIndex: 1000 }}>
          <div className={`toast toast-${toast.type} show`} style={{ transform: 'none', background: '#0b111e' }}>
            <span className="toast-message">{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}
