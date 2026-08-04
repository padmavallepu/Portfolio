require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');

const initSchema = require('./config/initSchema');
const adminRoutes = require('./routes/admin');
const projectRoutes = require('./routes/projects');
const skillRoutes = require('./routes/skills');
const messageRoutes = require('./routes/messages');

const app = express();

app.use(cors());
app.use(express.json());

// Serve the frontend as static files (single deployable unit)
app.use(express.static(path.join(__dirname, '..', 'frontend')));

app.use('/api/admin', adminRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/skills', skillRoutes);
app.use('/api/messages', messageRoutes);

app.get('/api/health', (req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 3000;

initSchema()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Portfolio server listening on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize database schema:', err.message);
    process.exit(1);
  });
