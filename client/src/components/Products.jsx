import React, { useState } from 'react';
import axios from 'axios';
import { Plus, Search, Edit2, Trash2, X } from 'lucide-react';

export default function Products({ products, refresh, showToast, apiUrl }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({ id: '', name: '', category: 'Electronics', price: '', stock: '' });

  const categories = ['Electronics', 'Apparel', 'Home & Kitchen', 'Books', 'Fitness & Outdoors', 'Other'];

  const filtered = products.filter(p => 
    (category === 'All' || p.category === category) &&
    (p.name.toLowerCase().includes(search.toLowerCase()) || p.category.toLowerCase().includes(search.toLowerCase()))
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (formData.id) {
        await axios.put(`${apiUrl}/products/${formData.id}`, formData);
        showToast('Product updated successfully!');
      } else {
        await axios.post(`${apiUrl}/products`, formData);
        showToast('Product created successfully!');
      }
      setModalOpen(false);
      refresh();
    } catch (err) {
      showToast('Error saving product', 'danger');
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this product?')) {
      try {
        await axios.delete(`${apiUrl}/products/${id}`);
        showToast('Product deleted', 'warning');
        refresh();
      } catch (err) {
        showToast('Error deleting product', 'danger');
      }
    }
  };

  const openAdd = () => {
    setFormData({ id: '', name: '', category: 'Electronics', price: '', stock: '' });
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setFormData({ id: p._id, name: p.name, category: p.category, price: p.price, stock: p.stock });
    setModalOpen(true);
  };

  return (
    <div className="view-section active">
      <div className="glass-card">
        <div className="filter-bar">
          <div className="search-input-wrapper">
            <input type="text" className="search-input" placeholder="Search products..." value={search} onChange={e => setSearch(e.target.value)} />
            <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          </div>
          <div className="filter-actions">
            <select className="select-dropdown" value={category} onChange={e => setCategory(e.target.value)}>
              <option value="All">All Categories</option>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <button className="btn btn-primary" onClick={openAdd}><Plus size={18} /> Add Product</button>
          </div>
        </div>

        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Product details</th>
                <th>Category</th>
                <th style={{ textAlign: 'right' }}>Price</th>
                <th style={{ textAlign: 'center' }}>Stock status</th>
                <th style={{ textAlign: 'right', paddingRight: '2rem' }}>Stock level</th>
                <th style={{ textAlign: 'right', paddingRight: '1.5rem' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p._id}>
                  <td>
                    <div className="td-product">
                      <div className="prod-thumbnail">📦</div>
                      <div className="prod-details">
                        <span className="prod-name">{p.name}</span>
                        <span className="prod-id" style={{fontSize:'0.75rem', fontFamily:'monospace', color:'var(--text-muted)'}}>{p._id.slice(-6)}</span>
                      </div>
                    </div>
                  </td>
                  <td><span className="badge-category">{p.category}</span></td>
                  <td style={{ textAlign: 'right', fontWeight: 700 }}>${p.price.toFixed(2)}</td>
                  <td style={{ textAlign: 'center' }}>
                    <span className={`badge-stock ${p.stock === 0 ? 'stock-out' : p.stock < 5 ? 'stock-low' : 'stock-in'}`}>
                      {p.stock === 0 ? 'Out of Stock' : p.stock < 5 ? 'Low Stock' : 'In Stock'}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right', paddingRight: '2rem', fontWeight: 600, color: p.stock < 5 ? '#f87171' : 'var(--text-primary)' }}>{p.stock}</td>
                  <td style={{ textAlign: 'right', paddingRight: '1.5rem' }}>
                    <div className="actions-cell" style={{ justifyContent: 'flex-end' }}>
                      <button className="btn-icon btn-icon-edit" onClick={() => openEdit(p)}><Edit2 size={15} /></button>
                      <button className="btn-icon btn-icon-delete" onClick={() => handleDelete(p._id)}><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="modal-overlay active">
          <div className="modal-container">
            <button className="modal-close" onClick={() => setModalOpen(false)}><X size={20} /></button>
            <div className="modal-header">
              <h3>{formData.id ? 'Edit Product' : 'Add New Product'}</h3>
            </div>
            <form className="modal-form" onSubmit={handleSubmit}>
              <div className="field-group">
                <label>Product Name *</label>
                <input type="text" className="checkout-input" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
              </div>
              <div className="field-group">
                <label>Category *</label>
                <select className="select-dropdown" style={{ width: '100%' }} value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} required>
                  {categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="field-group">
                  <label>Price ($) *</label>
                  <input type="number" step="0.01" className="checkout-input" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} required />
                </div>
                <div className="field-group">
                  <label>Stock Quantity *</label>
                  <input type="number" className="checkout-input" value={formData.stock} onChange={e => setFormData({...formData, stock: e.target.value})} required />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{formData.id ? 'Save Changes' : 'Create Product'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
