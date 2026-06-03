const express = require('express');
const router  = express.Router();
const db      = require('../db');

router.get('/', async (req, res) => {
  const [rows] = await db.query('SELECT * FROM categories');
  res.json({ success: true, data: rows });
});

router.get('/:id', async (req, res) => {
  const [rows] = await db.query('SELECT * FROM categories WHERE id = ?', [req.params.id]);
  if (!rows.length) return res.status(404).json({ success: false, message: 'Not found' });
  res.json({ success: true, data: rows[0] });
});

router.post('/', async (req, res) => {
  const { name, slug } = req.body;
  if (!name || !slug) return res.status(400).json({ success: false, message: 'name and slug required' });
  try {
    const [result] = await db.query('INSERT INTO categories (name, slug) VALUES (?, ?)', [name, slug]);
    res.status(201).json({ success: true, message: 'Category created', id: result.insertId });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

router.put('/:id', async (req, res) => {
  const { name, slug } = req.body;
  await db.query('UPDATE categories SET name=?, slug=? WHERE id=?', [name, slug, req.params.id]);
  res.json({ success: true, message: 'Category updated' });
});

router.delete('/:id', async (req, res) => {
  await db.query('DELETE FROM categories WHERE id = ?', [req.params.id]);
  res.json({ success: true, message: 'Category deleted' });
});

module.exports = router;