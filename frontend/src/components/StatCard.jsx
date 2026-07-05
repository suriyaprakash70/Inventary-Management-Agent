import React from 'react';

export default function StatCard({ label, value, tone = 'default', suffix }) {
  const toneColor = {
    default: 'var(--text-primary)',
    amber: 'var(--accent-amber)',
    teal: 'var(--accent-teal)',
    danger: 'var(--accent-danger)'
  }[tone];

  return (
    <div className="card stat-card">
      <p className="stat-label">{label}</p>
      <p className="stat-value mono" style={{ color: toneColor }}>
        {value}
        {suffix && <span className="stat-suffix">{suffix}</span>}
      </p>
    </div>
  );
}
