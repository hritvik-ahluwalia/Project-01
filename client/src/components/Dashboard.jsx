import React from 'react';
import { Package, ShoppingCart, DollarSign, AlertTriangle } from 'lucide-react';

export default function Dashboard({ products, orders }) {
  const categories = [...new Set(products.map(p => p.category))].length;
  const pendingOrders = orders.filter(o => o.status === 'Pending' || o.status === 'Processing').length;
  const revenue = orders.filter(o => o.status === 'Completed').reduce((sum, o) => sum + o.total, 0);
  
  const lowStockProducts = products.filter(p => p.stock < 5).sort((a, b) => a.stock - b.stock);

  const formatCurrency = (amt) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amt);

  return (
    <div className="view-section active">
      <div className="kpi-grid">
        <div className="glass-card kpi-card kpi-blue">
          <div className="kpi-content">
            <span className="kpi-label">Total Products</span>
            <span className="kpi-value">{products.length}</span>
            <span className="kpi-trend">{categories} categories registered</span>
          </div>
          <div className="kpi-icon-wrapper"><Package /></div>
        </div>

        <div className="glass-card kpi-card kpi-cyan">
          <div className="kpi-content">
            <span className="kpi-label">Total Orders</span>
            <span className="kpi-value">{orders.length}</span>
            <span className="kpi-trend">{pendingOrders} pending completion</span>
          </div>
          <div className="kpi-icon-wrapper"><ShoppingCart /></div>
        </div>

        <div className="glass-card kpi-card kpi-green">
          <div className="kpi-content">
            <span className="kpi-label">Revenue Generated</span>
            <span className="kpi-value">{formatCurrency(revenue)}</span>
            <span className="kpi-trend">From completed orders</span>
          </div>
          <div className="kpi-icon-wrapper"><DollarSign /></div>
        </div>

        <div className={`glass-card kpi-card kpi-amber ${lowStockProducts.length > 0 ? 'pulse-warning' : ''}`}>
          <div className="kpi-content">
            <span className="kpi-label">Low Stock Alerts</span>
            <span className="kpi-value">{lowStockProducts.length}</span>
            <span className="kpi-trend">Items under 5 units</span>
          </div>
          <div className="kpi-icon-wrapper"><AlertTriangle /></div>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Simplified React Chart Placeholder */}
        <div className="glass-card">
          <div className="dashboard-card-title">
            <h2>Revenue Performance</h2>
            <span className="badge-category" style={{borderColor: 'rgba(99,102,241,0.2)', color: '#818cf8'}}>Analytics Tracking</span>
          </div>
          <div className="empty-state" style={{ height: '240px' }}>
            <p>Data visualization linked to MERN backend.</p>
          </div>
        </div>

        <div className="glass-card">
          <div className="dashboard-card-title">
            <h2>Inventory Warnings</h2>
            <span className="text-danger" style={{fontSize: '0.78rem', fontWeight: 700}}>Critical Levels (&lt; 5)</span>
          </div>
          <div className="low-stock-list">
            {lowStockProducts.length === 0 ? (
              <div className="empty-state">
                <p className="text-success" style={{ fontWeight: 600 }}>All Items In Healthy Supply!</p>
              </div>
            ) : (
              lowStockProducts.map(p => (
                <div key={p._id} className="low-stock-item">
                  <div className="low-stock-info">
                    <span className="low-stock-name">{p.name}</span>
                    <div className="low-stock-prog-wrapper">
                      <div className="low-stock-bar-bg">
                        <div className="low-stock-bar-fill" style={{ width: `${Math.min((p.stock / 5) * 100, 100)}%`, background: p.stock === 0 ? 'var(--danger)' : 'var(--warning)' }}></div>
                      </div>
                      <span className="low-stock-perc">{p.stock}/5</span>
                    </div>
                  </div>
                  <span className={`badge-stock ${p.stock === 0 ? 'stock-out' : 'stock-low'}`}>{p.stock === 0 ? 'OUT OF STOCK' : `${p.stock} Left`}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
