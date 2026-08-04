(() => {
  const state = { token: sessionStorage.getItem('admin_token') || null };

  const loginScreen = document.getElementById('login-screen');
  const adminScreen = document.getElementById('admin-screen');
  const loginForm = document.getElementById('login-form');
  const loginError = document.getElementById('login-error');
  const logoutBtn = document.getElementById('logout-btn');

  async function api(path, options = {}) {
    const res = await fetch(`/api${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(state.token ? { Authorization: `Bearer ${state.token}` } : {}),
        ...(options.headers || {}),
      },
    });
    if (res.status === 204) return null;
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Something went wrong.');
    return data;
  }

  // ---------- Auth ----------
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    loginError.textContent = '';
    const fd = new FormData(loginForm);
    try {
      const data = await api('/admin/login', {
        method: 'POST',
        body: JSON.stringify({ password: fd.get('password') }),
      });
      state.token = data.token;
      sessionStorage.setItem('admin_token', data.token);
      enterAdmin();
    } catch (err) {
      loginError.textContent = err.message;
    }
  });

  logoutBtn.addEventListener('click', () => {
    state.token = null;
    sessionStorage.removeItem('admin_token');
    location.reload();
  });

  function enterAdmin() {
    loginScreen.classList.add('hidden');
    adminScreen.classList.remove('hidden');
    loadProjects();
    loadSkills();
    loadMessages();
  }

  // ---------- Projects ----------
  const projectModal = document.getElementById('project-modal');
  const projectForm = document.getElementById('project-form');
  const modalTitle = document.getElementById('modal-title');
  const projectError = document.getElementById('project-error');
  const deleteProjectBtn = document.getElementById('delete-project-btn');

  async function loadProjects() {
    const list = document.getElementById('admin-projects-list');
    list.innerHTML = '';
    try {
      const projects = await api('/projects');
      if (!projects.length) {
        list.innerHTML = '<p class="admin-row-sub">No projects yet.</p>';
        return;
      }
      projects.forEach((p) => {
        const row = document.createElement('div');
        row.className = 'admin-row';
        row.innerHTML = `
          <div>
            <div class="admin-row-title"></div>
            <div class="admin-row-sub"></div>
          </div>
          <div class="admin-row-actions"><button>Edit</button></div>
        `;
        row.querySelector('.admin-row-title').textContent = p.title;
        row.querySelector('.admin-row-sub').textContent = p.tech_stack;
        row.querySelector('button').addEventListener('click', () => openProjectModal(p));
        list.appendChild(row);
      });
    } catch (err) {
      list.innerHTML = `<p class="admin-row-sub">${err.message}</p>`;
    }
  }

  function openProjectModal(project) {
    projectError.textContent = '';
    projectForm.reset();
    if (project) {
      modalTitle.textContent = 'Edit project';
      projectForm.id.value = project.id;
      projectForm.title.value = project.title;
      projectForm.description.value = project.description;
      projectForm.tech_stack.value = project.tech_stack;
      projectForm.image_url.value = project.image_url || '';
      projectForm.live_url.value = project.live_url || '';
      projectForm.repo_url.value = project.repo_url || '';
      projectForm.featured.checked = !!project.featured;
      deleteProjectBtn.classList.remove('hidden');
    } else {
      modalTitle.textContent = 'New project';
      projectForm.id.value = '';
      deleteProjectBtn.classList.add('hidden');
    }
    projectModal.classList.remove('hidden');
  }

  function closeProjectModal() { projectModal.classList.add('hidden'); }

  document.getElementById('new-project-btn').addEventListener('click', () => openProjectModal(null));
  document.getElementById('cancel-project-btn').addEventListener('click', closeProjectModal);
  document.getElementById('modal-close').addEventListener('click', closeProjectModal);
  projectModal.addEventListener('click', (e) => { if (e.target === projectModal) closeProjectModal(); });

  projectForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    projectError.textContent = '';
    const id = projectForm.id.value;
    const payload = {
      title: projectForm.title.value.trim(),
      description: projectForm.description.value.trim(),
      tech_stack: projectForm.tech_stack.value.trim(),
      image_url: projectForm.image_url.value.trim(),
      live_url: projectForm.live_url.value.trim(),
      repo_url: projectForm.repo_url.value.trim(),
      featured: projectForm.featured.checked ? 1 : 0,
    };
    try {
      if (id) {
        await api(`/projects/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
      } else {
        await api('/projects', { method: 'POST', body: JSON.stringify(payload) });
      }
      closeProjectModal();
      loadProjects();
    } catch (err) {
      projectError.textContent = err.message;
    }
  });

  deleteProjectBtn.addEventListener('click', async () => {
    const id = projectForm.id.value;
    if (!id || !confirm('Delete this project? This cannot be undone.')) return;
    try {
      await api(`/projects/${id}`, { method: 'DELETE' });
      closeProjectModal();
      loadProjects();
    } catch (err) {
      projectError.textContent = err.message;
    }
  });

  // ---------- Skills ----------
  async function loadSkills() {
    const list = document.getElementById('admin-skills-list');
    list.innerHTML = '';
    try {
      const skills = await api('/skills');
      skills.forEach((s) => {
        const row = document.createElement('div');
        row.className = 'admin-row';
        row.innerHTML = `
          <div>
            <div class="admin-row-title"></div>
            <div class="admin-row-sub"></div>
          </div>
          <div class="admin-row-actions"><button>Remove</button></div>
        `;
        row.querySelector('.admin-row-title').textContent = s.name;
        row.querySelector('.admin-row-sub').textContent = `${s.category} · ${s.proficiency}/5`;
        row.querySelector('button').addEventListener('click', async () => {
          if (!confirm(`Remove "${s.name}"?`)) return;
          await api(`/skills/${s.id}`, { method: 'DELETE' });
          loadSkills();
        });
        list.appendChild(row);
      });
    } catch (err) {
      list.innerHTML = `<p class="admin-row-sub">${err.message}</p>`;
    }
  }

  document.getElementById('skill-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      await api('/skills', {
        method: 'POST',
        body: JSON.stringify({
          name: fd.get('name'),
          category: fd.get('category') || 'general',
          proficiency: Number(fd.get('proficiency')),
        }),
      });
      e.target.reset();
      loadSkills();
    } catch (err) {
      alert(err.message);
    }
  });

  // ---------- Messages ----------
  async function loadMessages() {
    const list = document.getElementById('admin-messages-list');
    list.innerHTML = '';
    try {
      const messages = await api('/messages');
      if (!messages.length) {
        list.innerHTML = '<p class="admin-row-sub">No messages yet.</p>';
        return;
      }
      messages.forEach((m) => {
        const row = document.createElement('div');
        row.className = 'admin-row';
        row.innerHTML = `
          <div>
            <div class="admin-row-title"></div>
            <div class="admin-row-sub"></div>
          </div>
        `;
        row.querySelector('.admin-row-title').textContent = `${m.name} <${m.email}>`;
        row.querySelector('.admin-row-sub').textContent = m.message;
        list.appendChild(row);
      });
    } catch (err) {
      list.innerHTML = `<p class="admin-row-sub">${err.message}</p>`;
    }
  }

  // ---------- Boot ----------
  if (state.token) {
    enterAdmin();
  }
})();
