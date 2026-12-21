const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Temporary in-memory storage (resets when the server restarts)
let users = [
  { id: 1, name: 'Asha Kumar', email: 'asha@example.com', role: 'Developer' },
  { id: 2, name: 'Ravi Shankar', email: 'ravi@example.com', role: 'Designer' }
];
let nextId = 3;
const ROLES = ['Developer', 'Designer', 'Analyst'];

function validate(body, currentId) {
  const name = String(body?.name ?? '').trim();
  const email = String(body?.email ?? '').trim().toLowerCase();
  const role = String(body?.role ?? '');
  const errors = [];
  if (name.length < 2) errors.push('Name needs at least 2 characters.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push('Enter a valid email.');
  else if (users.some(u => u.email === email && u.id !== currentId)) errors.push('That email is already used.');
  if (!ROLES.includes(role)) errors.push('Choose a role.');
  return { errors, data: { name, email, role } };
}

const findUser = id => users.find(u => u.id === Number(id));

// READ all
app.get('/api/users', (req, res) => res.json(users));

// READ one
app.get('/api/users/:id', (req, res) => {
  const user = findUser(req.params.id);
  if (!user) return res.status(404).json({ errors: ['User not found.'] });
  res.json(user);
});

// CREATE
app.post('/api/users', (req, res) => {
  const { errors, data } = validate(req.body);
  if (errors.length) return res.status(400).json({ errors });
  const user = { id: nextId++, ...data };
  users.push(user);
  res.status(201).json(user);
});

// UPDATE
app.put('/api/users/:id', (req, res) => {
  const user = findUser(req.params.id);
  if (!user) return res.status(404).json({ errors: ['User not found.'] });
  const { errors, data } = validate(req.body, user.id);
  if (errors.length) return res.status(400).json({ errors });
  Object.assign(user, data);
  res.json(user);
});

// DELETE
app.delete('/api/users/:id', (req, res) => {
  const user = findUser(req.params.id);
  if (!user) return res.status(404).json({ errors: ['User not found.'] });
  users = users.filter(u => u !== user);
  res.status(204).end();
});

app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
