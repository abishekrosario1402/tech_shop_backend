const express    = require('express');
const cors = require('cors');
const db         = require('./db');
require('dotenv').config();

const app = express();
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());

// ── Routes ──────────────────────────────────────────
app.use('/api/users',      require('./routes/users'));
app.use('/api/categories', require('./routes/categories'));
app.use('/api/products',   require('./routes/products'));
app.use('/api/orders',     require('./routes/orders'));
app.use('/api/posts',      require('./routes/posts'));

// ── Health check ────────────────────────────────────
app.get('/', (req, res) => {
  res.json({ message: '✅ API is running!', version: '1.0' });
});

// ── 404 handler ─────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// ── Start ───────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, async () => {
  try {
    await db.query('SELECT 1');
    console.log('✅ MySQL connected!');
  } catch (e) { console.error('❌ DB Error:', e.message); }
  console.log(`🚀 Server running → http://localhost:${PORT}`);
});