import React, { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import api from '../api/axios';
import StatCard from '../components/StatCard.jsx';
import './Dashboard.css';

const PIE_COLORS = ['#F2B705', '#2DD9C4', '#F2542D', '#8B96A8', '#5B7FD9'];

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSummary();
  }, []);

  const loadSummary = async () => {
    setLoading(true);
    try {
      const res = await api.get('/dashboard/summary');
      setSummary(res.data);
    } catch (err) {
      setError('Could not load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <p className="text-muted">Loading dashboard…</p>;
  if (error) return <div className="error-banner">{error}</div>;
  if (!summary) return null;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Overview</h1>
          <p className="page-subtitle">Real-time snapshot of every product on the shelf.</p>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard label="Total Products" value={summary.totalProducts} />
        <StatCard label="Total Units in Stock" value={summary.totalUnits.toLocaleString()} />
        <StatCard label="Inventory Value" value={`$${summary.totalValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}`} tone="teal" />
        <StatCard label="Low Stock Items" value={summary.lowStockCount} tone="amber" />
        <StatCard label="Out of Stock" value={summary.outOfStockCount} tone="danger" />
      </div>

      <div className="charts-grid">
        <div className="card chart-card">
          <h3 className="card-title">Lowest Stock Levels</h3>
          <p className="card-subtitle">The 8 products closest to running out.</p>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={summary.stockLevelChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2A3550" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: '#9BA8C2', fontSize: 11 }} interval={0} angle={-20} textAnchor="end" height={70} />
              <YAxis tick={{ fill: '#9BA8C2', fontSize: 11 }} />
              <Tooltip
                contentStyle={{ background: '#1D2740', border: '1px solid #3A4870', borderRadius: 8, fontSize: 12 }}
                labelStyle={{ color: '#E9EDF5' }}
              />
              <Bar dataKey="quantity" fill="#F2B705" radius={[4, 4, 0, 0]} name="Current qty" />
              <Bar dataKey="threshold" fill="#3A4870" radius={[4, 4, 0, 0]} name="Reorder threshold" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card chart-card">
          <h3 className="card-title">Units by Category</h3>
          <p className="card-subtitle">Where your stock is concentrated.</p>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={summary.categoryChartData}
                dataKey="units"
                nameKey="category"
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={90}
                paddingAngle={3}
              >
                {summary.categoryChartData.map((entry, index) => (
                  <Cell key={entry.category} fill={PIE_COLORS[index % PIE_COLORS.length]} stroke="none" />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: '#1D2740', border: '1px solid #3A4870', borderRadius: 8, fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 12, color: '#9BA8C2' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <h3 className="card-title">Recent Stock Movements</h3>
        {summary.recentTransactions.length === 0 ? (
          <p className="empty-text">No stock movements recorded yet.</p>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Type</th>
                <th>Qty</th>
                <th>By</th>
                <th>When</th>
              </tr>
            </thead>
            <tbody>
              {summary.recentTransactions.map((t) => (
                <tr key={t.id}>
                  <td>{t.productName} <span className="mono text-muted">({t.sku})</span></td>
                  <td>
                    <span className={`badge ${t.type === 'IN' ? 'badge-ok' : 'badge-low'}`}>
                      {t.type === 'IN' ? '↓ IN' : '↑ OUT'}
                    </span>
                  </td>
                  <td className="mono">{t.quantity}</td>
                  <td>{t.performedBy}</td>
                  <td className="text-muted">{new Date(t.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
