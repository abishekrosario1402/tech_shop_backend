const express = require('express');
const router  = express.Router();
const db      = require('../db');

// GET all products (with category name)
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT p.*, c.name AS category_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
    `);
    res.json({ success: true, data: rows });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT p.*, c.name AS category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.id = ?',
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, data: rows[0] });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

router.post('/', async (req, res) => {
  const { name, description, price, stock, category_id, image_url } = req.body;
  if (!name || !price) return res.status(400).json({ success: false, message: 'name and price required' });
  try {
    const [result] = await db.query(
      'INSERT INTO products (name, description, price, stock, category_id, image_url) VALUES (?,?,?,?,?,?)',
      [name, description, price, stock || 0, category_id, image_url]
    );
    res.status(201).json({ success: true, message: 'Product created', id: result.insertId });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

router.put('/:id', async (req, res) => {
  const { name, description, price, stock, category_id, image_url } = req.body;
  try {
    await db.query(
      'UPDATE products SET name=?, description=?, price=?, stock=?, category_id=?, image_url=? WHERE id=?',
      [name, description, price, stock, category_id, image_url, req.params.id]
    );
    res.json({ success: true, message: 'Product updated' });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

router.delete('/:id', async (req, res) => {
  await db.query('DELETE FROM products WHERE id = ?', [req.params.id]);
  res.json({ success: true, message: 'Product deleted' });
});

module.exports = router;