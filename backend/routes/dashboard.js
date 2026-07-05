const express = require('express');
const { readDb } = require('../utils/db');
const authMiddleware = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

// Summary stats for dashboard cards + charts
router.get('/summary', (req, res) => {
  const db = readDb();
  const products = db.products;

  const totalProducts = products.length;
  const totalUnits = products.reduce((sum, p) => sum + p.quantity, 0);
  const totalValue = products.reduce((sum, p) => sum + p.quantity * p.unitPrice, 0);
  const lowStockItems = products.filter(p => p.quantity <= p.lowStockThreshold && p.quantity > 0);
  const outOfStockItems = products.filter(p => p.quantity === 0);

  const categoryBreakdown = {};
  products.forEach(p => {
    categoryBreakdown[p.category] = (categoryBreakdown[p.category] || 0) + p.quantity;
  });

  const categoryChartData = Object.entries(categoryBreakdown).map(([category, units]) => ({
    category,
    units
  }));

  const stockLevelChartData = products
    .slice()
    .sort((a, b) => a.quantity - b.quantity)
    .slice(0, 8)
    .map(p => ({ name: p.name, quantity: p.quantity, threshold: p.lowStockThreshold }));

  const recentTransactions = [...db.transactions]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  res.json({
    totalProducts,
    totalUnits,
    totalValue,
    lowStockCount: lowStockItems.length,
    outOfStockCount: outOfStockItems.length,
    categoryChartData,
    stockLevelChartData,
    recentTransactions
  });
});

// Alerts: low stock + out of stock products
router.get('/alerts', (req, res) => {
  const db = readDb();
  const lowStock = db.products.filter(p => p.quantity <= p.lowStockThreshold && p.quantity > 0);
  const outOfStock = db.products.filter(p => p.quantity === 0);
  res.json({ lowStock, outOfStock });
});

module.exports = router;
