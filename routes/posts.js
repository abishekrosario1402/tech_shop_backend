const express = require('express');
const router  = express.Router();
const db      = require('../db');

router.get('/', async (req, res) => {
  const [rows] = await db.query('SELECT p.*, u.name AS author FROM posts p JOIN users u ON p.user_id = u.id');
  res.json({ success: true, data: rows });
});

router.get('/:id', async (req, res) => {
  const [rows] = await db.query('SELECT * FROM posts WHERE id = ?', [req.params.id]);
  if (!rows.length) return res.status(404).json({ success: false, message: 'Post not found' });
  res.json({ success: true, data: rows[0] });
});

router.post('/', async (req, res) => {
  const { user_id, title, slug, content, status } = req.body;
  if (!user_id || !title || !slug) return res.status(400).json({ success: false, message: 'user_id, title, slug required' });
  try {
    const [result] = await db.query(
      'INSERT INTO posts (user_id, title, slug, content, status) VALUES (?,?,?,?,?)',
      [user_id, title, slug, content, status || 'draft']
    );
    res.status(201).json({ success: true, message: 'Post created', id: result.insertId });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

router.put('/:id', async (req, res) => {
  const { title, slug, content, status } = req.body;
  await db.query('UPDATE posts SET title=?, slug=?, content=?, status=? WHERE id=?',
    [title, slug, content, status, req.params.id]);
  res.json({ success: true, message: 'Post updated' });
});

router.delete('/:id', async (req, res) => {
  await db.query('DELETE FROM posts WHERE id = ?', [req.params.id]);
  res.json({ success: true, message: 'Post deleted' });
});

module.exports = router;