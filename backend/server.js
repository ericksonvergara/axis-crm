
const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
const path = require('path');
const bodyParser = require('body-parser');

const app = express();
const PORT = process.env.PORT || 3000;

// Configuración de Middleware
app.use(cors());
app.use(bodyParser.json());

// Servir archivos estáticos del frontend desde la carpeta 'frontend'
app.use(express.static(path.join(__dirname, '../frontend')));

// Configuración de conexión a PostgreSQL
const pool = new Pool({
  user: process.env.DB_USER || 'axis',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'AXIS_CRM',
  password: process.env.DB_PASSWORD || '123456789',
  port: process.env.DB_PORT || 5432,
});

// --- API ENDPOINTS ---

app.get('/api/contacts', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM contacts ORDER BY created_at DESC');
    res.json(result.rows.map(row => ({
      id: row.id,
      ownerId: row.owner_id,
      name: row.name,
      companyName: row.company_name,
      role: row.role,
      phone: row.phone,
      email: row.email,
      website: row.website,
      origin: row.origin,
      serviceType: row.service_type,
      contractValue: parseFloat(row.contract_value),
      status: row.status,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    })));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error en base de datos' });
  }
});

app.post('/api/contacts', async (req, res) => {
  const c = req.body;
  const query = `
    INSERT INTO contacts (id, owner_id, name, company_name, role, phone, email, website, origin, service_type, contract_value, status)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
    ON CONFLICT (id) DO UPDATE SET
      name = EXCLUDED.name, company_name = EXCLUDED.company_name, 
      status = EXCLUDED.status, updated_at = CURRENT_TIMESTAMP
    RETURNING *;
  `;
  const values = [c.id || `c-${Date.now()}`, c.ownerId, c.name, c.companyName, c.role, c.phone, c.email, c.website, c.origin, c.serviceType, c.contractValue || 0, c.status];
  try {
    const result = await pool.query(query, values);
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Error al guardar contacto' });
  }
});

app.get('/api/tasks', async (req, res) => {
  const { contactId } = req.query;
  try {
    let query = 'SELECT * FROM tasks';
    let params = [];
    if (contactId) { query += ' WHERE contact_id = $1'; params.push(contactId); }
    query += ' ORDER BY date ASC';
    const result = await pool.query(query, params);
    res.json(result.rows.map(row => ({
      id: row.id, contactId: row.contact_id, ownerId: row.owner_id,
      title: row.title, date: row.date, time: row.time, channel: row.channel,
      description: row.description, isCompleted: row.is_completed
    })));
  } catch (err) { res.status(500).json({ message: 'Error en tareas' }); }
});

app.post('/api/tasks', async (req, res) => {
  const t = req.body;
  const query = `
    INSERT INTO tasks (id, contact_id, owner_id, title, date, time, channel, description, is_completed)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, date = EXCLUDED.date, is_completed = EXCLUDED.is_completed
    RETURNING *;
  `;
  const values = [t.id || `t-${Date.now()}`, t.contactId, t.ownerId, t.title, t.date, t.time, t.channel, t.description, t.isCompleted];
  try {
    const result = await pool.query(query, values);
    res.json(result.rows[0]);
  } catch (err) { res.status(500).json({ message: 'Error al guardar tarea' }); }
});

app.get('/api/goals', async (req, res) => {
  try {
    const result = await pool.query('SELECT data FROM settings WHERE key = $1', ['master_goals']);
    res.json(result.rows[0]?.data || {});
  } catch (err) { res.status(500).json({ message: 'Error en metas' }); }
});

app.post('/api/goals', async (req, res) => {
  try {
    const data = JSON.stringify(req.body);
    await pool.query('INSERT INTO settings (key, data) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET data = EXCLUDED.data', ['master_goals', data]);
    res.json({ success: true });
  } catch (err) { res.status(500).json({ message: 'Error al guardar metas' }); }
});

// Captura todas las demás rutas y sirve el index.html del frontend
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

app.listen(PORT, () => {
  console.log(`AXIS Backend corriendo en puerto ${PORT}`);
});
