// Populates the database with placeholder content so the site isn't empty
// on first run. Edit the arrays below with your real projects and skills,
// then run: npm run seed
require('dotenv').config();
const pool = require('./db');
const initSchema = require('./initSchema');

const projects = [
  {
    title: 'Task Management App',
    description:
      'A full-stack task tracker with authentication, real-time updates, and a drag-friendly board view.',
    tech_stack: 'Node.js, Express, SQLite, Socket.io',
    image_url: '',
    live_url: '',
    repo_url: 'https://github.com/your-username/task-manager',
    featured: 1,
    sort_order: 1,
  },
  {
    title: 'Recipe Finder',
    description:
      'Search and save recipes by ingredient, with a responsive grid layout and offline favorites.',
    tech_stack: 'React, REST API, LocalStorage',
    image_url: '',
    live_url: '',
    repo_url: '',
    featured: 1,
    sort_order: 2,
  },
  {
    title: 'Weather Dashboard',
    description: 'A clean weather dashboard with 5-day forecasts and saved locations.',
    tech_stack: 'JavaScript, OpenWeather API, Chart.js',
    image_url: '',
    live_url: '',
    repo_url: '',
    featured: 0,
    sort_order: 3,
  },
];

const skills = [
  { name: 'JavaScript', category: 'language', proficiency: 4, sort_order: 1 },
  { name: 'HTML & CSS', category: 'language', proficiency: 5, sort_order: 2 },
  { name: 'Node.js', category: 'backend', proficiency: 4, sort_order: 3 },
  { name: 'Express', category: 'backend', proficiency: 4, sort_order: 4 },
  { name: 'MySQL', category: 'database', proficiency: 3, sort_order: 5 },
  { name: 'Git & GitHub', category: 'tools', proficiency: 4, sort_order: 6 },
];

async function seed() {
  await initSchema();

  const [existingProjects] = await pool.query('SELECT COUNT(*) AS count FROM projects');
  if (existingProjects[0].count === 0) {
    for (const p of projects) {
      await pool.query(
        `INSERT INTO projects (title, description, tech_stack, image_url, live_url, repo_url, featured, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [p.title, p.description, p.tech_stack, p.image_url, p.live_url, p.repo_url, p.featured, p.sort_order]
      );
    }
    console.log(`Seeded ${projects.length} projects.`);
  } else {
    console.log('Projects table already has data — skipping.');
  }

  const [existingSkills] = await pool.query('SELECT COUNT(*) AS count FROM skills');
  if (existingSkills[0].count === 0) {
    for (const s of skills) {
      await pool.query(
        'INSERT INTO skills (name, category, proficiency, sort_order) VALUES (?, ?, ?, ?)',
        [s.name, s.category, s.proficiency, s.sort_order]
      );
    }
    console.log(`Seeded ${skills.length} skills.`);
  } else {
    console.log('Skills table already has data — skipping.');
  }

  await pool.end();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
