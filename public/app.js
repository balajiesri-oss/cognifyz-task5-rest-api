const API = '/api/users';
const $ = id => document.getElementById(id);
let editingId = null;

async function request(url, method = 'GET', body) {
  const res = await fetch(url, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined
  });
  if (res.status === 204) return null;
  const data = await res.json();
  if (!res.ok) throw new Error(data.errors.join(' '));
  return data;
}

function showMessage(text, isError = false) {
  $('message').textContent = text;
  $('message').className = isError ? 'error' : '';
}

function makeButton(label, className, onClick) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.className = className;
  button.onclick = onClick;
  return button;
}

// Fetch data from the API and display it
async function loadUsers() {
  try {
    const users = await request(API);
    $('list').replaceChildren(...users.map(user => {
      const li = document.createElement('li');
      const info = document.createElement('div');
      const name = document.createElement('strong');
      const detail = document.createElement('span');
      name.textContent = user.name;
      detail.textContent = `${user.role}, ${user.email}`;
      info.append(name, detail);
      const actions = document.createElement('div');
      actions.className = 'actions';
      actions.append(
        makeButton('Edit', 'plain', () => startEdit(user)),
        makeButton('Delete', 'danger', () => removeUser(user))
      );
      li.append(info, actions);
      return li;
    }));
    if (!users.length) $('list').innerHTML = '<li>No members yet. Add one above.</li>';
  } catch {
    showMessage('Could not load members. Check that the server is running.', true);
  }
}

function startEdit(user) {
  editingId = user.id;
  $('name').value = user.name;
  $('email').value = user.email;
  $('role').value = user.role;
  $('formTitle').textContent = 'Edit member';
  $('save').textContent = 'Save changes';
  $('cancel').hidden = false;
  $('name').focus();
}

function resetForm() {
  editingId = null;
  $('form').reset();
  $('formTitle').textContent = 'Add a member';
  $('save').textContent = 'Add member';
  $('cancel').hidden = true;
}

async function removeUser(user) {
  if (!confirm(`Delete ${user.name}?`)) return;
  try {
    await request(`${API}/${user.id}`, 'DELETE');
    if (editingId === user.id) resetForm();
    showMessage('Member deleted.');
  } catch (err) {
    showMessage(err.message, true);
  }
  loadUsers();
}

$('form').onsubmit = async event => {
  event.preventDefault();
  const body = { name: $('name').value, email: $('email').value, role: $('role').value };
  try {
    if (editingId) await request(`${API}/${editingId}`, 'PUT', body);
    else await request(API, 'POST', body);
    showMessage(editingId ? 'Changes saved.' : 'Member added.');
    resetForm();
    loadUsers();
  } catch (err) {
    showMessage(err.message, true);
  }
};

$('cancel').onclick = () => { resetForm(); showMessage(''); };
loadUsers();
