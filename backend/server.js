// backend/server.js
const express = require('express');
const cors = require('cors');
const { pool, ensureTable } = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// GET /tasks
app.get('/tasks', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM tasks ORDER BY id');
    res.status(200).json(rows);
  } catch (err) {
    console.error('GET /tasks error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /tasks
app.post('/tasks', async (req, res) => {
  const { title } = req.body;
  if (!title) return res.status(400).json({ error: 'title is required' });
  try {
    const { rows } = await pool.query(
      'INSERT INTO tasks (title) VALUES ($1) RETURNING *',
      [title]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error('POST /tasks error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /tasks/:id
app.put('/tasks/:id', async (req, res) => {
  const id = parseInt(req.params.id);
  const { completed, title } = req.body;
  try {
    const updateFields = [];
    const values = [];
    let idx = 1;
    if (completed !== undefined) {
      updateFields.push(`completed = $${idx++}`);
      values.push(completed);
    }
    if (title !== undefined) {
      updateFields.push(`title = $${idx++}`);
      values.push(title);
    }
    if (updateFields.length === 0) return res.status(400).json({ error: 'nothing to update' });
    values.push(id);
    const { rows } = await pool.query(
      `UPDATE tasks SET ${updateFields.join(', ')} WHERE id = $${idx} RETURNING *`,
      values
    );
    res.status(200).json(rows[0]);
  } catch (err) {
    console.error('PUT /tasks/:id error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /tasks/:id
app.delete('/tasks/:id', async (req, res) => {
  const id = parseInt(req.params.id);
  try {
    await pool.query('DELETE FROM tasks WHERE id = $1', [id]);
    res.status(204).send();
  } catch (err) {
    console.error('DELETE /tasks/:id error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.listen(PORT, async () => {
  try {
    await ensureTable();
    console.log(`✅ Backend corriendo en puerto ${PORT}`);
  } catch (err) {
    console.error('Failed to ensure DB table', err);
    process.exit(1);
  }
});
