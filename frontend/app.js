// frontend/app.js
const API = 'http://localhost:3000';

async function loadTasks() {
  try {
    const res = await fetch(`${API}/tasks`);
    if (!res.ok) throw new Error('Fetch failed');
    const tasks = await res.json();
    const ul = document.getElementById('tasks');
    ul.innerHTML = '';
    tasks.forEach(t => {
      const li = document.createElement('li');
      li.className = 'task' + (t.completed ? ' completed' : '');
      li.innerHTML = `<span>${escapeHtml(t.title)}</span>
        <div>
          <button onclick="toggle(${t.id}, ${!t.completed})">${t.completed ? 'Reabrir' : 'Completar'}</button>
          <button onclick="removeTask(${t.id})">Eliminar</button>
        </div>`;
      ul.appendChild(li);
    });
  } catch (err) {
    console.error(err);
    alert('Error cargando tareas');
  }
}

async function addTask() {
  const title = document.getElementById('newTask').value.trim();
  if (!title) return alert('Agrega un título');
  try {
    const res = await fetch(`${API}/tasks`, {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({title})
    });
    if (!res.ok) throw new Error('create failed');
    document.getElementById('newTask').value = '';
    await loadTasks();
  } catch (err) {
    console.error(err);
    alert('Error creando tarea');
  }
}

async function toggle(id, completed) {
  try {
    const res = await fetch(`${API}/tasks/${id}`, {
      method: 'PUT',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({completed})
    });
    if (!res.ok) throw new Error('update failed');
    await loadTasks();
  } catch (err) {
    console.error(err);
    alert('Error actualizando tarea');
  }
}

async function removeTask(id) {
  if (!confirm('Eliminar tarea?')) return;
  try {
    const res = await fetch(`${API}/tasks/${id}`, { method: 'DELETE' });
    if (res.status !== 204) throw new Error('delete failed');
    await loadTasks();
  } catch (err) {
    console.error(err);
    alert('Error eliminando tarea');
  }
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"]/g, function (s) {
    return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[s];
  });
}

document.getElementById('addBtn').addEventListener('click', addTask);
window.onload = loadTasks;
