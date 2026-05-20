import React, { useState } from 'react';
import axios from 'axios';
import { Search, X } from 'lucide-react';

export default function OrdersHistory({ orders, refresh, showToast, apiUrl }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const filtered = orders.filter(o => 
    (statusFilter === 'All' || o.status === statusFilter) &&
    (o.customerName.toLowerCase().includes(search.toLowerCase()) || o._id.includes(search))
  );

  const getStatusClass = (status) => {
    switch(status) {
      case 'Processing': return 'status-processing';
      case 'Completed': return 'status-completed';
      case 'Cancelled': return 'status-cancelled';
      default: return 'status-pending';
    }
  };

  const handleStatusChange = async (e) => {
    const newStatus = e.target.value;
    try {
      await axios.put(`${apiUrl}/orders/${selectedOrder._id}/status`, { status: newStatus });
      showToast(`Order status updated to ${newStatus}`);
      setSelectedOrder({ ...selectedOrder, status: newStatus });
      refresh();
    } catch (err) {
      showToast(err.response?.data?.error || 'Error updating status', 'danger');
    }
  };

  return (
    <div className="view-section active">
      <div className="glass-card">
        <div className="filter-bar">
          <div className="search-input-wrapper">
            <input type="text" className="search-input" placeholder="Search orders..." value={search} onChange={e => setSearch(e.target.value)} />
            <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          </div>
          <select className="select-dropdown" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Processing">Processing</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer Name</th>
                <th>Date placed</th>
                <th style={{ textAlign: 'center' }}>Item quantity</th>
                <th style={{ textAlign: 'right' }}>Total price</th>
                <th style={{ textAlign: 'center' }}>Order status</th>
                <th style={{ textAlign: 'right', paddingRight: '1.5rem' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(o => (
                <tr key={o._id}>
                  <td style={{ fontFamily: 'monospace', fontWeight: 700, color: '#c7d2fe' }}>{o._id.slice(-6).toUpperCase()}</td>
                  <td style={{ fontWeight: 600 }}>{o.customerName}</td>
                  <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                  <td style={{ textAlign: 'center', fontWeight: 500 }}>{o.items.reduce((s, i) => s + i.quantity, 0)} items</td>
                  <td style={{ textAlign: 'right', fontWeight: 700, color: '#fff' }}>${o.total.toFixed(2)}</td>
                  <td style={{ textAlign: 'center' }}>
                    <span className={`badge-status ${getStatusClass(o.status)}`}>{o.status}</span>
                  </td>
                  <td style={{ textAlign: 'right', paddingRight: '1.5rem' }}>
                    <button className="btn btn-outline" style={{ padding: '0.4rem 0.85rem', fontSize: '0.78rem' }} onClick={() => setSelectedOrder(o)}>
                      Manage Invoice
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedOrder && (
        <div className="modal-overlay active">
          <div className="modal-container modal-large">
            <button className="modal-close" onClick={() => setSelectedOrder(null)}><X size={20} /></button>
            
            <div className="invoice-top">
              <div className="invoice-meta">
                <span className="invoice-id">ORD-{selectedOrder._id.slice(-6).toUpperCase()}</span>
                <span className="invoice-date">Placed on {new Date(selectedOrder.createdAt).toLocaleDateString()}</span>
                <span style={{ fontWeight: 600, color: 'var(--text-primary)', marginTop: '0.5rem' }}>Customer: {selectedOrder.customerName}</span>
              </div>
              <div className="invoice-status-section">
                <span className={`badge-status ${getStatusClass(selectedOrder.status)}`}>{selectedOrder.status}</span>
                <div className="field-group" style={{ alignItems: 'flex-end', marginTop: '0.5rem' }}>
                  <select className="select-dropdown" value={selectedOrder.status} onChange={handleStatusChange} style={{ minWidth: '155px', padding: '0.5rem 1.5rem', fontSize: '0.8rem' }}>
                    <option value="Pending">Pending</option>
                    <option value="Processing">Processing</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="invoice-body">
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '0.75rem' }}>
                Itemized Summary
              </div>
              <div className="table-container" style={{ border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius-md)', background: 'rgba(0,0,0,0.1)' }}>
                <table className="custom-table" style={{ fontSize: '0.85rem' }}>
                  <thead>
                    <tr>
                      <th style={{ padding: '0.75rem 1rem' }}>Item details</th>
                      <th style={{ textAlign: 'right', padding: '0.75rem 1rem' }}>Price</th>
                      <th style={{ textAlign: 'center', padding: '0.75rem 1rem' }}>Quantity</th>
                      <th style={{ textAlign: 'right', padding: '0.75rem 1rem' }}>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedOrder.items.map((item, idx) => (
                      <tr key={idx}>
                        <td style={{ padding: '0.75rem 1rem', fontWeight: 600, color: 'var(--text-primary)' }}>{item.name}</td>
                        <td style={{ textAlign: 'right', padding: '0.75rem 1rem' }}>${item.price.toFixed(2)}</td>
                        <td style={{ textAlign: 'center', padding: '0.75rem 1rem', fontWeight: 600 }}>{item.quantity}</td>
                        <td style={{ textAlign: 'right', padding: '0.75rem 1rem', fontWeight: 700, color: '#fff' }}>${(item.price * item.quantity).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="order-split-layout" style={{ gridTemplateColumns: '1.2fr 1fr', gap: '1.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.25rem' }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: '1.4' }}>
                <strong>Manager Note:</strong> Status changes occur in real-time. Transitioning an order status to <strong>Cancelled</strong> automatically returns stock quantities back to product catalog inventory.
              </div>
              <div className="checkout-summary" style={{ marginBottom: 0, padding: '1rem' }}>
                <div className="summary-row"><span>Subtotal</span><span>${selectedOrder.subtotal.toFixed(2)}</span></div>
                {selectedOrder.discount > 0 && <div className="summary-row"><span>Discount</span><span className="discount-text">-${selectedOrder.discount.toFixed(2)}</span></div>}
                <div className="summary-row"><span>Tax (8%)</span><span>${selectedOrder.tax.toFixed(2)}</span></div>
                <div className="summary-row total-row" style={{ fontSize: '1.05rem' }}><span>Total Amount</span><span>${selectedOrder.total.toFixed(2)}</span></div>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
