(() => {
  document.getElementById('year').textContent = new Date().getFullYear();

  // Mobile nav toggle
  const navToggle = document.getElementById('nav-toggle');
  const navLinks = document.getElementById('nav-links');
  navToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });
  navLinks.querySelectorAll('a').forEach((link) =>
    link.addEventListener('click', () => navLinks.classList.remove('open'))
  );

  // ---------- Projects ----------
  async function loadProjects() {
    const status = document.getElementById('projects-status');
    const grid = document.getElementById('projects-grid');
    try {
      const res = await fetch('/api/projects');
      if (!res.ok) throw new Error('Request failed');
      const projects = await res.json();

      if (!projects.length) {
        status.textContent = 'No projects yet — check back soon.';
        return;
      }
      status.remove();

      projects.forEach((p) => {
        const card = document.createElement('article');
        card.className = 'project-card';
        card.innerHTML = `
          ${p.featured ? '<span class="project-featured-tag">Featured</span>' : ''}
          <h3 class="project-title"></h3>
          <p class="project-desc"></p>
          <p class="project-tech"></p>
          <div class="project-links"></div>
        `;
        card.querySelector('.project-title').textContent = p.title;
        card.querySelector('.project-desc').textContent = p.description;
        card.querySelector('.project-tech').textContent = p.tech_stack;

        const links = card.querySelector('.project-links');
        if (p.live_url) {
          const a = document.createElement('a');
          a.href = p.live_url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Live site';
          links.appendChild(a);
        }
        if (p.repo_url) {
          const a = document.createElement('a');
          a.href = p.repo_url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Source';
          links.appendChild(a);
        }
        grid.appendChild(card);
      });
    } catch (err) {
      status.textContent = 'Could not load projects right now.';
    }
  }

  // ---------- Skills ----------
  async function loadSkills() {
    const list = document.getElementById('skills-list');
    try {
      const res = await fetch('/api/skills');
      if (!res.ok) throw new Error('Request failed');
      const skills = await res.json();

      skills.forEach((s) => {
        const row = document.createElement('div');
        row.className = 'skill-row';
        const dots = Array.from({ length: 5 }, (_, i) =>
          `<span class="skill-dot ${i < s.proficiency ? 'filled' : ''}"></span>`
        ).join('');
        row.innerHTML = `
          <div>
            <div class="skill-name"></div>
            <div class="skill-category"></div>
          </div>
          <div class="skill-dots">${dots}</div>
        `;
        row.querySelector('.skill-name').textContent = s.name;
        row.querySelector('.skill-category').textContent = s.category;
        list.appendChild(row);
      });
    } catch (err) {
      list.innerHTML = '<p class="status-note">Could not load skills right now.</p>';
    }
  }

  // ---------- Contact form ----------
  const contactForm = document.getElementById('contact-form');
  const feedback = document.getElementById('contact-feedback');

  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    feedback.textContent = '';
    feedback.className = 'form-feedback';

    const fd = new FormData(contactForm);
    const payload = {
      name: fd.get('name'),
      email: fd.get('email'),
      message: fd.get('message'),
    };

    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Something went wrong.');

      feedback.textContent = "Thanks — I'll get back to you soon.";
      feedback.classList.add('success');
      contactForm.reset();
    } catch (err) {
      feedback.textContent = err.message;
      feedback.classList.add('error');
    }
  });

  loadProjects();
  loadSkills();
})();
