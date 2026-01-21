
const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = process.env.PORT || 3000;

// Configuración de Middleware
app.use(cors());
app.use(bodyParser.json());

// Configuración de conexión a PostgreSQL
// Asegúrate de que estos datos coincidan con tu instalación local de Postgres
const pool = new Pool({
  user: 'axis',
  host: 'localhost',
  database: 'AXIS_CRM',
  password: '123456789',
  port: 5432,
});

// --- RUTAS DE CONTACTOS ---

// Obtener todos los contactos
app.get('/api/contacts', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM contacts ORDER BY created_at DESC');
    // Mapeo de snake_case (DB) a camelCase (Frontend)
    const contacts = result.rows.map(row => ({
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
    }));
    res.json(contacts);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error al obtener contactos' });
  }
});

// Guardar o actualizar contacto
app.post('/api/contacts', async (req, res) => {
  const c = req.body;
  const query = `
    INSERT INTO contacts (id, owner_id, name, company_name, role, phone, email, website, origin, service_type, contract_value, status)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
    ON CONFLICT (id) DO UPDATE SET
      name = EXCLUDED.name,
      company_name = EXCLUDED.company_name,
      role = EXCLUDED.role,
      phone = EXCLUDED.phone,
      email = EXCLUDED.email,
      website = EXCLUDED.website,
      origin = EXCLUDED.origin,
      service_type = EXCLUDED.service_type,
      contract_value = EXCLUDED.contract_value,
      status = EXCLUDED.status,
      updated_at = CURRENT_TIMESTAMP
    RETURNING *;
  `;
  const values = [
    c.id || `c-${Date.now()}`, c.ownerId, c.name, c.companyName, c.role, 
    c.phone, c.email, c.website, c.origin, c.serviceType, c.contractValue || 0, c.status
  ];

  try {
    const result = await pool.query(query, values);
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error al guardar contacto' });
  }
});

// --- RUTAS DE TAREAS (Agenda) ---

app.get('/api/tasks', async (req, res) => {
  const { contactId } = req.query;
  try {
    let query = 'SELECT * FROM tasks';
    let params = [];
    if (contactId) {
      query += ' WHERE contact_id = $1';
      params.push(contactId);
    }
    query += ' ORDER BY date ASC, time ASC';
    const result = await pool.query(query, params);
    res.json(result.rows.map(row => ({
      id: row.id,
      contactId: row.contact_id,
      ownerId: row.owner_id,
      title: row.title,
      date: row.date,
      time: row.time,
      channel: row.channel,
      description: row.description,
      isCompleted: row.is_completed
    })));
  } catch (err) {
    res.status(500).json({ message: 'Error al obtener tareas' });
  }
});

app.post('/api/tasks', async (req, res) => {
  const t = req.body;
  const query = `
    INSERT INTO tasks (id, contact_id, owner_id, title, date, time, channel, description, is_completed)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    ON CONFLICT (id) DO UPDATE SET
      title = EXCLUDED.title,
      date = EXCLUDED.date,
      time = EXCLUDED.time,
      is_completed = EXCLUDED.is_completed
    RETURNING *;
  `;
  const values = [t.id || `t-${Date.now()}`, t.contactId, t.ownerId, t.title, t.date, t.time, t.channel, t.description, t.isCompleted];
  try {
    const result = await pool.query(query, values);
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Error al guardar tarea' });
  }
});

// --- RUTAS DE INTERACCIONES (Trazabilidad) ---

app.get('/api/interactions', async (req, res) => {
  const { contactId } = req.query;
  try {
    const result = await pool.query('SELECT * FROM interactions WHERE contact_id = $1 ORDER BY timestamp DESC', [contactId]);
    res.json(result.rows.map(row => ({
      id: row.id,
      contactId: row.contact_id,
      ownerId: row.owner_id,
      timestamp: row.timestamp,
      channel: row.channel,
      summary: row.summary,
      attachments: row.attachments
    })));
  } catch (err) {
    res.status(500).json({ message: 'Error al obtener interacciones' });
  }
});

app.post('/api/interactions', async (req, res) => {
  const i = req.body;
  const query = 'INSERT INTO interactions (id, contact_id, owner_id, channel, summary, attachments) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *';
  const values = [i.id || `i-${Date.now()}`, i.contactId, i.ownerId, i.channel, i.summary, JSON.stringify(i.attachments || [])];
  try {
    const result = await pool.query(query, values);
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Error al guardar interacción' });
  }
});

// --- RUTAS DE METAS ---

app.get('/api/goals', async (req, res) => {
  try {
    // Las metas se guardan como un único objeto JSON de configuración global o por usuario
    const result = await pool.query('SELECT data FROM settings WHERE key = $1', ['master_goals']);
    res.json(result.rows[0]?.data || {});
  } catch (err) {
    res.status(500).json({ message: 'Error al obtener metas' });
  }
});

app.post('/api/goals', async (req, res) => {
  try {
    const data = JSON.stringify(req.body);
    await pool.query('INSERT INTO settings (key, data) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET data = EXCLUDED.data', ['master_goals', data]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: 'Error al guardar metas' });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor AXIS CRM corriendo en http://localhost:${PORT}`);
});
