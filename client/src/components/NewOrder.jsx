import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Search, ShoppingCart, Trash2 } from 'lucide-react';

export default function NewOrder({ products, refresh, showToast, apiUrl }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [coupon, setCoupon] = useState(null);
  const navigate = useNavigate();

  const categories = ['Electronics', 'Apparel', 'Home & Kitchen', 'Books', 'Fitness & Outdoors', 'Other'];

  const filteredProducts = products.filter(p => 
    (category === 'All' || p.category === category) &&
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  const addToCart = (product) => {
    if (product.stock === 0) {
      showToast('Item out of stock!', 'danger');
      return;
    }
    const existing = cart.find(item => item.productId === product._id);
    if (existing) {
      if (existing.quantity >= product.stock) {
        showToast(`Limit of ${product.stock} reached.`, 'warning');
        return;
      }
      setCart(cart.map(item => item.productId === product._id ? { ...item, quantity: item.quantity + 1 } : item));
    } else {
      setCart([...cart, { productId: product._id, name: product.name, price: product.price, quantity: 1 }]);
    }
  };

  const updateQuantity = (productId, newQty) => {
    if (newQty <= 0) {
      setCart(cart.filter(item => item.productId !== productId));
      return;
    }
    const product = products.find(p => p._id === productId);
    if (newQty > product.stock) {
      showToast(`Only ${product.stock} available.`, 'warning');
      return;
    }
    setCart(cart.map(item => item.productId === productId ? { ...item, quantity: newQty } : item));
  };

  const applyCoupon = () => {
    if (couponCode === 'WELCOME10') { setCoupon(0.1); showToast('10% Coupon Applied!'); }
    else if (couponCode === 'SUPER30') { setCoupon(0.3); showToast('30% Coupon Applied!'); }
    else { setCoupon(null); showToast('Invalid coupon', 'danger'); }
  };

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const discount = coupon ? subtotal * coupon : 0;
  const taxable = Math.max(subtotal - discount, 0);
  const tax = taxable * 0.08;
  const total = taxable + tax;

  const placeOrder = async () => {
    if (!customerName) return showToast('Please enter customer name', 'danger');
    if (cart.length === 0) return showToast('Cart is empty', 'danger');

    try {
      await axios.post(`${apiUrl}/orders`, {
        customerName,
        items: cart,
        subtotal,
        tax,
        discount,
        total
      });
      showToast('Order placed successfully!');
      setCart([]);
      setCustomerName('');
      setCouponCode('');
      setCoupon(null);
      refresh();
      navigate('/orders');
    } catch (err) {
      showToast(err.response?.data?.error || 'Failed to place order', 'danger');
    }
  };

  return (
    <div className="view-section active">
      <div className="order-split-layout">
        <div className="glass-card" style={{ minHeight: '500px' }}>
          <div className="filter-bar" style={{ marginBottom: '1.25rem' }}>
            <div className="search-input-wrapper">
              <input type="text" className="search-input" placeholder="Search catalog..." value={search} onChange={e => setSearch(e.target.value)} />
              <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            </div>
            <select className="select-dropdown" value={category} onChange={e => setCategory(e.target.value)}>
              <option value="All">All Categories</option>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div className="catalog-grid">
            {filteredProducts.map(p => (
              <div key={p._id} className={`catalog-card ${p.stock === 0 ? 'out-of-stock' : ''}`} onClick={() => addToCart(p)}>
                <div className="catalog-emoji">📦</div>
                <div className="catalog-title">{p.name}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>{p.category}</div>
                <div className="catalog-price-stock">
                  <span className="catalog-price">${p.price.toFixed(2)}</span>
                  <span className={`badge-stock ${p.stock === 0 ? 'stock-out' : p.stock < 5 ? 'stock-low' : 'stock-in'}`}>
                    {p.stock === 0 ? 'Out of Stock' : `${p.stock} units`}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card checkout-card">
          <div className="checkout-header">
            <h3><ShoppingCart size={20} color="var(--primary)" /> Selected Products</h3>
            <button className="clear-cart-btn" onClick={() => setCart([])}>Clear Cart</button>
          </div>

          <div className="cart-items-container">
            {cart.length === 0 ? (
              <div className="empty-state" style={{ height: '180px' }}>
                <p>Cart is currently empty.</p>
              </div>
            ) : (
              cart.map(item => (
                <div key={item.productId} className="cart-item">
                  <div className="cart-item-details">
                    <span className="cart-item-name">{item.name}</span>
                    <span className="cart-item-price">${item.price.toFixed(2)} each</span>
                  </div>
                  <div className="quantity-control">
                    <button className="quantity-btn" onClick={() => updateQuantity(item.productId, item.quantity - 1)}>-</button>
                    <span className="quantity-val">{item.quantity}</span>
                    <button className="quantity-btn" onClick={() => updateQuantity(item.productId, item.quantity + 1)}>+</button>
                  </div>
                  <span className="cart-item-subtotal">${(item.price * item.quantity).toFixed(2)}</span>
                  <button className="cart-item-remove" onClick={() => setCart(cart.filter(i => i.productId !== item.productId))}><Trash2 size={16} /></button>
                </div>
              ))
            )}
          </div>

          <div className="checkout-fields">
            <div className="field-group">
              <label>Customer Name *</label>
              <input type="text" className="checkout-input" value={customerName} onChange={e => setCustomerName(e.target.value)} />
            </div>
            <div className="field-group">
              <label>Promo Code</label>
              <div className="coupon-row">
                <input type="text" className="checkout-input" style={{ textTransform: 'uppercase' }} value={couponCode} onChange={e => setCouponCode(e.target.value)} />
                <button className="btn btn-secondary" onClick={applyCoupon}>Apply</button>
              </div>
            </div>
          </div>

          <div className="checkout-summary">
            <div className="summary-row"><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
            {discount > 0 && <div className="summary-row"><span>Discount</span><span className="discount-text">-${discount.toFixed(2)}</span></div>}
            <div className="summary-row"><span>Tax (8%)</span><span>${tax.toFixed(2)}</span></div>
            <div className="summary-row total-row"><span>Total</span><span>${total.toFixed(2)}</span></div>
          </div>
          
          <button className="btn btn-primary" style={{ width: '100%', padding: '0.9rem' }} onClick={placeOrder}>Place Customer Order</button>
        </div>
      </div>
    </div>
  );
}
