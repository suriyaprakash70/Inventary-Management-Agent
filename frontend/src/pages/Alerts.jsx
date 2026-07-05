import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import './Dashboard.css';
import './Products.css';

export default function Alerts() {
  const [alerts, setAlerts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadAlerts();
  }, []);

  const loadAlerts = async () => {
    setLoading(true);
    try {
      const res = await api.get('/dashboard/alerts');
      setAlerts(res.data);
    } catch (err) {
      setError('Could not load alerts.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <p className="empty-text">Loading alerts…</p>;
  if (error) return <div className="error-banner">{error}</div>;

  const { outOfStock, lowStock } = alerts;
  const totalAlerts = outOfStock.length + lowStock.length;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Alerts</h1>
          <p className="page-subtitle">
            {totalAlerts === 0
              ? 'Everything is within healthy stock levels.'
              : `${totalAlerts} item${totalAlerts === 1 ? '' : 's'} need attention.`}
          </p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '1.2rem' }}>
        <h3 className="card-title">
          <span className="badge badge-out" style={{ marginRight: '0.5rem' }}>●</span>
          Out of Stock ({outOfStock.length})
        </h3>
        {outOfStock.length === 0 ? (
          <p className="empty-text">No products are out of stock. Nice work.</p>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Category</th>
                  <th>Supplier</th>
                </tr>
              </thead>
              <tbody>
                {outOfStock.map((p) => (
                  <tr key={p.id}>
                    <td>{p.name}</td>
                    <td className="mono text-muted">{p.sku}</td>
                    <td>{p.category}</td>
                    <td className="text-muted">{p.supplier || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card">
        <h3 className="card-title">
          <span className="badge badge-low" style={{ marginRight: '0.5rem' }}>●</span>
          Low Stock ({lowStock.length})
        </h3>
        {lowStock.length === 0 ? (
          <p className="empty-text">No products are running low.</p>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Qty</th>
                  <th>Threshold</th>
                  <th>Supplier</th>
                </tr>
              </thead>
              <tbody>
                {lowStock.map((p) => (
                  <tr key={p.id}>
                    <td>{p.name}</td>
                    <td className="mono text-muted">{p.sku}</td>
                    <td className="mono">{p.quantity}</td>
                    <td className="mono text-muted">{p.lowStockThreshold}</td>
                    <td className="text-muted">{p.supplier || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
