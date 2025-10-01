// index.js
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const { body, validationResult } = require('express-validator');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// DB
const dbFile = path.join(__dirname, 'data', 'formulario.db');
const fs = require('fs');
if (!fs.existsSync(path.join(__dirname, 'data'))) fs.mkdirSync(path.join(__dirname, 'data'));
const db = new sqlite3.Database(dbFile, (err) => {
  if (err) return console.error(err.message);
  console.log('Conectado a SQLite:', dbFile);
});

// Crear tabla
const createTableSQL = `
CREATE TABLE IF NOT EXISTS persons (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  dni TEXT UNIQUE,
  nombres TEXT,
  apellidos TEXT,
  fecha_nac TEXT,
  genero TEXT,
  ciudad TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
`;
db.run(createTableSQL);

// Validaciones comunes
const validations = [
  body('dni').isLength({ min: 7, max: 12 }).withMessage('DNI debe tener entre 7 y 12 caracteres'),
  body('nombres').notEmpty().withMessage('Nombres es obligatorio'),
  body('apellidos').notEmpty().withMessage('Apellidos es obligatorio'),
  body('fecha_nac').isISO8601().withMessage('Fecha de nacimiento inválida'),
  body('genero').isIn(['M','F','O']).withMessage('Género inválido'),
  body('ciudad').notEmpty().withMessage('Ciudad es obligatoria')
];

// CRUD
app.get('/api/persons', (req, res) => {
  db.all('SELECT * FROM persons ORDER BY id DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.get('/api/persons/:id', (req, res) => {
  db.get('SELECT * FROM persons WHERE id = ?', [req.params.id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: 'No encontrado' });
    res.json(row);
  });
});

app.post('/api/persons', validations, (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { dni, nombres, apellidos, fecha_nac, genero, ciudad } = req.body;
  const sql = `INSERT INTO persons (dni,nombres,apellidos,fecha_nac,genero,ciudad) VALUES (?,?,?,?,?,?)`;
  db.run(sql, [dni, nombres, apellidos, fecha_nac, genero, ciudad], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    db.get('SELECT * FROM persons WHERE id = ?', [this.lastID], (err, row) => {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json(row);
    });
  });
});

app.put('/api/persons/:id', validations, (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { dni, nombres, apellidos, fecha_nac, genero, ciudad } = req.body;
  const sql = `UPDATE persons SET dni=?, nombres=?, apellidos=?, fecha_nac=?, genero=?, ciudad=? WHERE id = ?`;
  db.run(sql, [dni, nombres, apellidos, fecha_nac, genero, ciudad, req.params.id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'No encontrado' });
    db.get('SELECT * FROM persons WHERE id = ?', [req.params.id], (err, row) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(row);
    });
  });
});

app.delete('/api/persons/:id', (req, res) => {
  db.run('DELETE FROM persons WHERE id = ?', [req.params.id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'No encontrado' });
    res.json({ message: 'Eliminado' });
  });
});

app.listen(PORT, () => console.log(`API escuchando en http://localhost:${PORT}`));