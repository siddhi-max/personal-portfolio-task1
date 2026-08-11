const projectList = document.getElementById('project-list');

async function loadProjects() {
  try {
    const response = await fetch('/api/projects');

    if (!response.ok) {
      throw new Error('API error');
    }

    const projects = await response.json();

    if (!projects.length) {
      projectList.innerHTML = '<p>No projects found.</p>';
      return;
    }

    projectList.innerHTML = projects.map(project => `
      <article class="card">
        <h3>${escapeHtml(project.title)}</h3>

        <p>${escapeHtml(project.description)}</p>

        <div class="tech">
          ${escapeHtml(project.technologies || '')}
        </div>

        <div class="card-links">
          ${
            project.github_url || project.project_url
              ? `<a href="${safeUrl(project.github_url || project.project_url)}" target="_blank" rel="noopener">GitHub ↗</a>`
              : ''
          }

          ${
            project.live_url
              ? `<a href="${safeUrl(project.live_url)}" target="_blank" rel="noopener">Live ↗</a>`
              : ''
          }
        </div>
      </article>
    `).join('');

  } catch (error) {
    console.error(error);

    projectList.innerHTML =
      '<p>Projects could not be loaded. Check the backend and database connection.</p>';
  }
}


function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  }[char]));
}


function safeUrl(value) {
  try {
    const url = new URL(value);

    return ['http:', 'https:'].includes(url.protocol)
      ? url.href
      : '#';

  } catch {
    return '#';
  }
}


document.getElementById('contact-form').addEventListener('submit', async (event) => {
  event.preventDefault();

  const status = document.getElementById('form-status');
  const form = event.currentTarget;

  try {
    const response = await fetch('/api/contact', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: form.name.value,
        email: form.email.value,
        message: form.message.value
      })
    });

    const data = await response.json();

    status.textContent = data.message;

    if (response.ok) {
      form.reset();
    }

  } catch {
    status.textContent =
      'Unable to send message. Please try again.';
  }
});


loadProjects();ss