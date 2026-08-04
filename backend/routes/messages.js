const express = require('express');
const rateLimit = require('express-rate-limit');
const pool = require('../config/db');
const { requireAdmin } = require('../middleware/adminAuth');

const router = express.Router();

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: { error: 'Too many messages sent. Please try again later.' },
});

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Public: submit a contact form message
router.post('/', contactLimiter, async (req, res) => {
  const { name, email, message } = req.body || {};

  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email, and message are all required.' });
  }
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'Enter a valid email address.' });
  }
  if (message.length > 5000) {
    return res.status(400).json({ error: 'Message is too long.' });
  }

  try {
    await pool.query('INSERT INTO messages (name, email, message) VALUES (?, ?, ?)', [
      name.trim(),
      email.trim(),
      message.trim(),
    ]);
    res.status(201).json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Could not send message. Please try again.' });
  }
});

// Admin-only: view submitted messages
router.get('/', requireAdmin, async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM messages ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Could not load messages.' });
  }
});

module.exports = router;
