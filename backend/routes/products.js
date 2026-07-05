const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { readDb, writeDb } = require('../utils/db');
const authMiddleware = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

// Get all products (supports ?search= & ?category=)
router.get('/', (req, res) => {
  const db = readDb();
  let products = db.products;

  const { search, category, lowStock } = req.query;

  if (search) {
    const term = search.toLowerCase();
    products = products.filter(p =>
      p.name.toLowerCase().includes(term) || p.sku.toLowerCase().includes(term)
    );
  }
  if (category) {
    products = products.filter(p => p.category.toLowerCase() === category.toLowerCase());
  }
  if (lowStock === 'true') {
    products = products.filter(p => p.quantity <= p.lowStockThreshold);
  }

  res.json(products);
});

// Get single product
router.get('/:id', (req, res) => {
  const db = readDb();
  const product = db.products.find(p => p.id === req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found.' });
  res.json(product);
});

// Create product
router.post('/', (req, res) => {
  const { name, sku, category, quantity, unitPrice, lowStockThreshold, supplier } = req.body;

  if (!name || !sku) {
    return res.status(400).json({ message: 'Name and SKU are required.' });
  }

  const db = readDb();
  const skuExists = db.products.find(p => p.sku.toLowerCase() === sku.toLowerCase());
  if (skuExists) {
    return res.status(409).json({ message: 'A product with this SKU already exists.' });
  }

  const newProduct = {
    id: uuidv4(),
    name,
    sku,
    category: category || 'Uncategorized',
    quantity: Number(quantity) || 0,
    unitPrice: Number(unitPrice) || 0,
    lowStockThreshold: Number(lowStockThreshold) || 10,
    supplier: supplier || '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  db.products.push(newProduct);
  writeDb(db);
  res.status(201).json(newProduct);
});

// Update product
router.put('/:id', (req, res) => {
  const db = readDb();
  const idx = db.products.findIndex(p => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Product not found.' });

  const allowedFields = ['name', 'sku', 'category', 'quantity', 'unitPrice', 'lowStockThreshold', 'supplier'];
  allowedFields.forEach(field => {
    if (req.body[field] !== undefined) {
      db.products[idx][field] = ['quantity', 'unitPrice', 'lowStockThreshold'].includes(field)
        ? Number(req.body[field])
        : req.body[field];
    }
  });
  db.products[idx].updatedAt = new Date().toISOString();

  writeDb(db);
  res.json(db.products[idx]);
});

// Delete product
router.delete('/:id', (req, res) => {
  const db = readDb();
  const idx = db.products.findIndex(p => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Product not found.' });

  const removed = db.products.splice(idx, 1);
  writeDb(db);
  res.json({ message: 'Product deleted.', product: removed[0] });
});

module.exports = router;
