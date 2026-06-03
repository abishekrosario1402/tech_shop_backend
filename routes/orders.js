const express = require('express');
const router  = express.Router();
const db      = require('../db');

// GET all orders with items
router.get('/', async (req, res) => {
  const [orders] = await db.query('SELECT o.*, u.name AS user_name FROM orders o JOIN users u ON o.user_id = u.id');
  res.json({ success: true, data: orders });
});

router.get('/:id', async (req, res) => {
  const [order] = await db.query('SELECT * FROM orders WHERE id = ?', [req.params.id]);
  if (!order.length) return res.status(404).json({ success: false, message: 'Order not found' });
  const [items] = await db.query(
    'SELECT oi.*, p.name AS product_name FROM order_items oi JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ?',
    [req.params.id]
  );
  res.json({ success: true, data: { ...order[0], items } });
});

// POST create order with items
router.post('/', async (req, res) => {
  const { user_id, address, items } = req.body;
  // items = [{ product_id, quantity, price }]
  if (!user_id || !items?.length)
    return res.status(400).json({ success: false, message: 'user_id and items required' });
  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const conn  = await db.getConnection();
  try {
    await conn.beginTransaction();
    const [order] = await conn.query(
      'INSERT INTO orders (user_id, total_amount, address) VALUES (?, ?, ?)',
      [user_id, total, address]
    );
    const orderId = order.insertId;
    for (const item of items) {
      await conn.query(
        'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?,?,?,?)',
        [orderId, item.product_id, item.quantity, item.price]
      );
    }
    await conn.commit();
    res.status(201).json({ success: true, message: 'Order created', order_id: orderId, total });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ success: false, error: err.message });
  } finally { conn.release(); }
});

// PATCH update status
router.patch('/:id/status', async (req, res) => {
  const { status } = req.body;
  await db.query('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id]);
  res.json({ success: true, message: 'Order status updated' });
});

router.delete('/:id', async (req, res) => {
  await db.query('DELETE FROM orders WHERE id = ?', [req.params.id]);
  res.json({ success: true, message: 'Order deleted' });
});

module.exports = router;