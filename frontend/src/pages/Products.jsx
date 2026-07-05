import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import Modal from '../components/Modal.jsx';
import './Dashboard.css';
import './Products.css';

const emptyForm = {
  name: '', sku: '', category: '', quantity: '', unitPrice: '', lowStockThreshold: '10', supplier: ''
};

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const res = await api.get('/products');
      setProducts(res.data);
    } catch (err) {
      setError('Could not load products.');
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      sku: product.sku,
      category: product.category,
      quantity: String(product.quantity),
      unitPrice: String(product.unitPrice),
      lowStockThreshold: String(product.lowStockThreshold),
      supplier: product.supplier || ''
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleChange = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, form);
      } else {
        await api.post('/products', form);
      }
      setModalOpen(false);
      loadProducts();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Could not save product.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/products/${product.id}`);
      loadProducts();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not delete product.');
    }
  };

  const filtered = products.filter((p) => {
    const term = search.toLowerCase();
    return p.name.toLowerCase().includes(term) || p.sku.toLowerCase().includes(term);
  });

  const stockBadge = (p) => {
    if (p.quantity === 0) return <span className="badge badge-out">Out of stock</span>;
    if (p.quantity <= p.lowStockThreshold) return <span className="badge badge-low">Low stock</span>;
    return <span className="badge badge-ok">In stock</span>;
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Products</h1>
          <p className="page-subtitle">Manage every SKU in your catalog.</p>
        </div>
        <button className="btn btn-primary" onClick={openAddModal}>+ Add Product</button>
      </div>

      <div className="card">
        <input
          className="search-input"
          type="text"
          placeholder="Search by name or SKU…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {error && <div className="error-banner">{error}</div>}
        {loading ? (
          <p className="empty-text">Loading products…</p>
        ) : filtered.length === 0 ? (
          <p className="empty-text">No products found. Try adding one.</p>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Category</th>
                  <th>Qty</th>
                  <th>Unit Price</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <tr key={p.id}>
                    <td>{p.name}</td>
                    <td className="mono text-muted">{p.sku}</td>
                    <td>{p.category}</td>
                    <td className="mono">{p.quantity}</td>
                    <td className="mono">${p.unitPrice.toFixed(2)}</td>
                    <td>{stockBadge(p)}</td>
                    <td className="row-actions">
                      <button className="btn btn-ghost btn-sm" onClick={() => openEditModal(p)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <Modal title={editingId ? 'Edit Product' : 'Add Product'} onClose={() => setModalOpen(false)}>
          {formError && <div className="error-banner">{formError}</div>}
          <form onSubmit={handleSave}>
            <div className="field">
              <label>Product name</label>
              <input value={form.name} onChange={handleChange('name')} required />
            </div>
            <div className="field-row">
              <div className="field">
                <label>SKU</label>
                <input value={form.sku} onChange={handleChange('sku')} required />
              </div>
              <div className="field">
                <label>Category</label>
                <input value={form.category} onChange={handleChange('category')} placeholder="e.g. Electronics" />
              </div>
            </div>
            <div className="field-row">
              <div className="field">
                <label>Quantity</label>
                <input type="number" min="0" value={form.quantity} onChange={handleChange('quantity')} required />
              </div>
              <div className="field">
                <label>Unit price ($)</label>
                <input type="number" min="0" step="0.01" value={form.unitPrice} onChange={handleChange('unitPrice')} required />
              </div>
            </div>
            <div className="field-row">
              <div className="field">
                <label>Low stock threshold</label>
                <input type="number" min="0" value={form.lowStockThreshold} onChange={handleChange('lowStockThreshold')} />
              </div>
              <div className="field">
                <label>Supplier</label>
                <input value={form.supplier} onChange={handleChange('supplier')} placeholder="Optional" />
              </div>
            </div>

            <button className="btn btn-primary auth-submit" type="submit" disabled={saving}>
              {saving ? 'Saving…' : editingId ? 'Save changes' : 'Add product'}
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
}
