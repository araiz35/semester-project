const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const app = express();
const PORT = 3000;

// ── Connect to MongoDB ────────────────────────────────────────────────────────
mongoose.connect('mongodb://127.0.0.1:27017/motomarket')
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('❌ MongoDB error:', err));

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(express.json());

app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] Request: ${req.method} ${req.url}`);
  next();
});

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Request-Time');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/auth', require('./routes/auth'));

// ── In-Memory Parts Data ──────────────────────────────────────────────────────
let parts = [
  { id: 1, name: 'Shoei X-Fifteen Carbon', price: 849.99, category: 'HELMETS', stockCount: 8, description: 'MotoGP-grade full-face helmet.', safetyRating: 'ECE 22.06', shellMaterial: 'Carbon Fiber' },
  { id: 2, name: 'AGV Pista GP RR', price: 1199.99, category: 'HELMETS', stockCount: 4, description: 'The most advanced helmet AGV has ever created.', safetyRating: 'ECE 22.06', shellMaterial: 'Carbon Fiber' },
  { id: 3, name: 'Bell Star MIPS', price: 449.99, category: 'HELMETS', stockCount: 15, description: 'Premium sport touring helmet with MIPS protection.', safetyRating: 'DOT / ECE 22.05', shellMaterial: 'Fiberglass Composite' },
  { id: 4, name: 'Michelin Power GP2', price: 219.99, category: 'TIRES', stockCount: 22, description: 'Track-bred performance tire.', rimSize: '17 inch', compoundType: 'Sport' },
  { id: 5, name: 'Pirelli Diablo Rosso IV', price: 189.99, category: 'TIRES', stockCount: 30, description: 'Uncompromising sport tire.', rimSize: '17 inch', compoundType: 'Sport-Touring' },
  { id: 6, name: 'Bridgestone Battlax T32', price: 159.99, category: 'TIRES', stockCount: 18, description: 'Long-lasting touring tire.', rimSize: '18 inch', compoundType: 'Touring' },
  { id: 7, name: 'Cardo Packtalk Edge', price: 329.99, category: 'ACCESSORIES', stockCount: 12, description: 'Premium Bluetooth communicator.', isUniversalFit: true, voltage: 5 },
  { id: 8, name: 'SW-Motech Tank Bag PRO', price: 124.99, category: 'ACCESSORIES', stockCount: 9, description: 'Modular magnetic tank bag.', isUniversalFit: false, voltage: null },
  { id: 9, name: 'Oxford Heated Grips', price: 64.99, category: 'ACCESSORIES', stockCount: 25, description: 'EVO heated grip system.', isUniversalFit: true, voltage: 12 }
];
let nextId = 10;

// ── Parts API ─────────────────────────────────────────────────────────────────
app.get('/api/parts', (req, res) => {
  const { category } = req.query;
  if (category) return res.json(parts.filter(p => p.category === category.toUpperCase()));
  res.json(parts);
});

app.get('/api/parts/:id', (req, res) => {
  const part = parts.find(p => p.id === parseInt(req.params.id));
  if (!part) return res.status(404).json({ error: 'Part not found' });
  res.json(part);
});

app.post('/api/parts', (req, res) => {
  const { name, price, category, stockCount, description, ...extras } = req.body;
  if (!name || !price || !category || !description) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  const newPart = { id: nextId++, name, price: parseFloat(price), category, stockCount: parseInt(stockCount) || 0, description, ...extras };
  parts.push(newPart);
  res.status(201).json(newPart);
});

app.put('/api/parts/:id', (req, res) => {
  const idx = parts.findIndex(p => p.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Part not found' });
  parts[idx] = { ...parts[idx], ...req.body, id: parts[idx].id };
  res.json(parts[idx]);
});

app.delete('/api/parts/:id', (req, res) => {
  const idx = parts.findIndex(p => p.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Part not found' });
  const removed = parts.splice(idx, 1)[0];
  res.json({ message: `Part "${removed.name}" deleted`, id: removed.id });
});

// ── Admin Report ──────────────────────────────────────────────────────────────
app.get('/admin/report', (req, res) => {
  const summary = {
    total: parts.length,
    helmets: parts.filter(p => p.category === 'HELMETS'),
    tires: parts.filter(p => p.category === 'TIRES'),
    accessories: parts.filter(p => p.category === 'ACCESSORIES'),
    totalValue: parts.reduce((sum, p) => sum + p.price * p.stockCount, 0).toFixed(2),
    generatedAt: new Date().toLocaleString()
  };
  res.render('report', { parts, summary });
});

app.listen(PORT, () => {
  console.log(`\n🏍  MotoMarket API running at http://localhost:${PORT}`);
  console.log(`📋  Admin report: http://localhost:${PORT}/admin/report\n`);
});