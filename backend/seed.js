// Run with: node seed.js
// Populates sample products so the dashboard has data to show immediately.
const { v4: uuidv4 } = require('uuid');
const { readDb, writeDb, ensureDb } = require('./utils/db');

ensureDb();
const db = readDb();

if (db.products.length > 0) {
  console.log('Products already exist. Skipping seed. Delete data/db.json to reseed everything.');
  process.exit(0);
}

const sampleProducts = [
  { name: 'Wireless Mouse', sku: 'ELEC-001', category: 'Electronics', quantity: 45, unitPrice: 12.99, lowStockThreshold: 15, supplier: 'TechSource Inc.' },
  { name: 'Mechanical Keyboard', sku: 'ELEC-002', category: 'Electronics', quantity: 8, unitPrice: 49.99, lowStockThreshold: 10, supplier: 'TechSource Inc.' },
  { name: 'USB-C Cable 2m', sku: 'ELEC-003', category: 'Electronics', quantity: 120, unitPrice: 5.5, lowStockThreshold: 30, supplier: 'CableWorks' },
  { name: 'A4 Paper Ream', sku: 'OFF-001', category: 'Office Supplies', quantity: 6, unitPrice: 4.25, lowStockThreshold: 20, supplier: 'PaperPlus' },
  { name: 'Ballpoint Pens (Box of 12)', sku: 'OFF-002', category: 'Office Supplies', quantity: 60, unitPrice: 3.1, lowStockThreshold: 15, supplier: 'PaperPlus' },
  { name: 'Stapler', sku: 'OFF-003', category: 'Office Supplies', quantity: 0, unitPrice: 6.75, lowStockThreshold: 5, supplier: 'PaperPlus' },
  { name: 'Office Chair', sku: 'FUR-001', category: 'Furniture', quantity: 14, unitPrice: 89.0, lowStockThreshold: 5, supplier: 'ComfortSeating Co.' },
  { name: 'Standing Desk', sku: 'FUR-002', category: 'Furniture', quantity: 3, unitPrice: 210.0, lowStockThreshold: 4, supplier: 'ComfortSeating Co.' },
  { name: 'LED Desk Lamp', sku: 'ELEC-004', category: 'Electronics', quantity: 22, unitPrice: 15.4, lowStockThreshold: 10, supplier: 'BrightHome' },
  { name: 'Whiteboard Markers (Pack of 4)', sku: 'OFF-004', category: 'Office Supplies', quantity: 9, unitPrice: 7.2, lowStockThreshold: 10, supplier: 'PaperPlus' }
];

const now = new Date().toISOString();
db.products = sampleProducts.map(p => ({
  id: uuidv4(),
  ...p,
  createdAt: now,
  updatedAt: now
}));

writeDb(db);
console.log(`Seeded ${db.products.length} sample products.`);
