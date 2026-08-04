const express = require('express');
const pool = require('../config/db');
const { requireAdmin } = require('../middleware/adminAuth');

const router = express.Router();

// Public: list all projects, featured first
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM projects ORDER BY featured DESC, sort_order ASC, created_at DESC'
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Could not load projects.' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM projects WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Project not found.' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Could not load project.' });
  }
});

// Admin-only: create
router.post('/', requireAdmin, async (req, res) => {
  const { title, description, tech_stack, image_url = '', live_url = '', repo_url = '', featured = 0, sort_order = 0 } =
    req.body || {};

  if (!title || !description || !tech_stack) {
    return res.status(400).json({ error: 'Title, description, and tech stack are required.' });
  }

  try {
    const [result] = await pool.query(
      `INSERT INTO projects (title, description, tech_stack, image_url, live_url, repo_url, featured, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [title, description, tech_stack, image_url, live_url, repo_url, featured ? 1 : 0, sort_order]
    );
    const [rows] = await pool.query('SELECT * FROM projects WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Could not create project.' });
  }
});

// Admin-only: update
router.put('/:id', requireAdmin, async (req, res) => {
  const [existingRows] = await pool.query('SELECT * FROM projects WHERE id = ?', [req.params.id]);
  if (!existingRows.length) return res.status(404).json({ error: 'Project not found.' });
  const existing = existingRows[0];

  const {
    title = existing.title,
    description = existing.description,
    tech_stack = existing.tech_stack,
    image_url = existing.image_url,
    live_url = existing.live_url,
    repo_url = existing.repo_url,
    featured = existing.featured,
    sort_order = existing.sort_order,
  } = req.body || {};

  if (!title || !description || !tech_stack) {
    return res.status(400).json({ error: 'Title, description, and tech stack are required.' });
  }

  try {
    await pool.query(
      `UPDATE projects SET title=?, description=?, tech_stack=?, image_url=?, live_url=?, repo_url=?, featured=?, sort_order=?
       WHERE id=?`,
      [title, description, tech_stack, image_url, live_url, repo_url, featured ? 1 : 0, sort_order, req.params.id]
    );
    const [rows] = await pool.query('SELECT * FROM projects WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Could not update project.' });
  }
});

// Admin-only: delete
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM projects WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Project not found.' });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: 'Could not delete project.' });
  }
});

module.exports = router;
