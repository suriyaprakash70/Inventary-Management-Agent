import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import './Auth.css';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const [tick, setTick] = useState(48213);

  useEffect(() => {
    const interval = setInterval(() => {
      setTick((prev) => prev + Math.floor(Math.random() * 7) - 2);
    }, 1400);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to sign in. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-screen">
      <div className="auth-visual">
        <div className="scan-line" />
        <div className="grid-floor" />

        <div className="rack">
          {[0, 1, 2].map((row) => (
            <div className="rack-shelf" key={row}>
              {[0, 1, 2, 3, 4].map((col) => (
                <div
                  className={`crate ${(row + col) % 3 === 0 ? 'crate-amber' : (row + col) % 3 === 1 ? 'crate-teal' : ''}`}
                  key={col}
                  style={{ animationDelay: `${(row * 5 + col) * 0.12}s` }}
                />
              ))}
            </div>
          ))}
        </div>

        <div className="hud">
          <p className="hud-label">UNITS TRACKED — LIVE</p>
          <p className="hud-number mono">{tick.toLocaleString()}</p>
          <div className="hud-row">
            <span className="hud-dot hud-dot-ok" /> 3 warehouses online
          </div>
        </div>

        <div className="visual-copy">
          <h1>StockPilot</h1>
          <p>Your inventory, watched around the clock.</p>
        </div>
      </div>

      <div className="auth-form-panel">
        <div className="auth-form-wrap">
          <div className="auth-brand-mobile">
            <span className="brand-mark">SP</span>
            <span>StockPilot</span>
          </div>

          <h2 className="auth-title">Sign in to your warehouse</h2>
          <p className="auth-subtitle">Monitor stock levels and keep every shelf accounted for.</p>

          {error && <div className="error-banner">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoFocus
              />
            </div>
            <div className="field">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button className="btn btn-primary auth-submit" type="submit" disabled={loading}>
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <p className="auth-switch">
            New to StockPilot? <Link to="/register">Create an account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
