const express = require('express');
const pool = require('../config/db');
const { requireAdmin } = require('../middleware/adminAuth');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM skills ORDER BY sort_order ASC, name ASC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Could not load skills.' });
  }
});

router.post('/', requireAdmin, async (req, res) => {
  const { name, category = 'general', proficiency = 3, sort_order = 0 } = req.body || {};
  if (!name) return res.status(400).json({ error: 'Skill name is required.' });

  try {
    const [result] = await pool.query(
      'INSERT INTO skills (name, category, proficiency, sort_order) VALUES (?, ?, ?, ?)',
      [name, category, proficiency, sort_order]
    );
    const [rows] = await pool.query('SELECT * FROM skills WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Could not create skill.' });
  }
});

router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM skills WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Skill not found.' });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: 'Could not delete skill.' });
  }
});

module.exports = router;
