const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { readDb, writeDb } = require('../utils/db');
const authMiddleware = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

// Get all transactions (most recent first)
router.get('/', (req, res) => {
  const db = readDb();
  const transactions = [...db.transactions].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );
  res.json(transactions);
});

// Record a stock movement: { productId, type: 'IN' | 'OUT', quantity, note }
router.post('/', (req, res) => {
  const { productId, type, quantity, note } = req.body;

  if (!productId || !type || !quantity) {
    return res.status(400).json({ message: 'productId, type, and quantity are required.' });
  }
  if (!['IN', 'OUT'].includes(type)) {
    return res.status(400).json({ message: "type must be 'IN' or 'OUT'." });
  }
  const qty = Number(quantity);
  if (isNaN(qty) || qty <= 0) {
    return res.status(400).json({ message: 'quantity must be a positive number.' });
  }

  const db = readDb();
  const product = db.products.find(p => p.id === productId);
  if (!product) return res.status(404).json({ message: 'Product not found.' });

  if (type === 'OUT' && product.quantity < qty) {
    return res.status(400).json({ message: `Insufficient stock. Only ${product.quantity} units available.` });
  }

  product.quantity = type === 'IN' ? product.quantity + qty : product.quantity - qty;
  product.updatedAt = new Date().toISOString();

  const transaction = {
    id: uuidv4(),
    productId,
    productName: product.name,
    sku: product.sku,
    type,
    quantity: qty,
    note: note || '',
    performedBy: req.user.name,
    createdAt: new Date().toISOString()
  };

  db.transactions.push(transaction);
  writeDb(db);

  res.status(201).json({ transaction, updatedProduct: product });
});

module.exports = router;
