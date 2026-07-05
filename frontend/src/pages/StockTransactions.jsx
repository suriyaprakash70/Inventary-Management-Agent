import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import './Dashboard.css';
import './Products.css';

export default function StockTransactions() {
  const [transactions, setTransactions] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [form, setForm] = useState({ productId: '', type: 'IN', quantity: '', note: '' });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [txRes, prodRes] = await Promise.all([api.get('/stock'), api.get('/products')]);
      setTransactions(txRes.data);
      setProducts(prodRes.data);
      if (prodRes.data.length > 0 && !form.productId) {
        setForm((f) => ({ ...f, productId: prodRes.data[0].id }));
      }
    } catch (err) {
      setError('Could not load stock data.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSuccess('');
    setSubmitting(true);
    try {
      await api.post('/stock', form);
      setSuccess('Stock movement recorded.');
      setForm({ ...form, quantity: '', note: '' });
      loadAll();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Could not record movement.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Stock Log</h1>
          <p className="page-subtitle">Record stock received or shipped, and review history.</p>
        </div>
      </div>

      <div className="stock-layout">
        <div className="card">
          <h3 className="card-title">Record a movement</h3>
          <p className="card-subtitle">Update quantities as stock moves in or out.</p>

          {formError && <div className="error-banner">{formError}</div>}
          {success && <div className="success-banner">{success}</div>}

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label>Product</label>
              <select value={form.productId} onChange={(e) => setForm({ ...form, productId: e.target.value })} required>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>{p.name} ({p.sku}) — {p.quantity} in stock</option>
                ))}
              </select>
            </div>
            <div className="field-row">
              <div className="field">
                <label>Movement type</label>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                  <option value="IN">Stock In (received)</option>
                  <option value="OUT">Stock Out (shipped/sold)</option>
                </select>
              </div>
              <div className="field">
                <label>Quantity</label>
                <input
                  type="number"
                  min="1"
                  value={form.quantity}
                  onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="field">
              <label>Note (optional)</label>
              <input value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="e.g. PO #4821" />
            </div>

            <button className="btn btn-primary auth-submit" type="submit" disabled={submitting || products.length === 0}>
              {submitting ? 'Recording…' : 'Record movement'}
            </button>
          </form>
        </div>

        <div className="card">
          <h3 className="card-title">Movement history</h3>
          {error && <div className="error-banner">{error}</div>}
          {loading ? (
            <p className="empty-text">Loading…</p>
          ) : transactions.length === 0 ? (
            <p className="empty-text">No movements recorded yet.</p>
          ) : (
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Type</th>
                    <th>Qty</th>
                    <th>Note</th>
                    <th>By</th>
                    <th>When</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((t) => (
                    <tr key={t.id}>
                      <td>{t.productName} <span className="mono text-muted">({t.sku})</span></td>
                      <td>
                        <span className={`badge ${t.type === 'IN' ? 'badge-ok' : 'badge-low'}`}>
                          {t.type === 'IN' ? '↓ IN' : '↑ OUT'}
                        </span>
                      </td>
                      <td className="mono">{t.quantity}</td>
                      <td className="text-muted">{t.note || '—'}</td>
                      <td>{t.performedBy}</td>
                      <td className="text-muted">{new Date(t.createdAt).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
