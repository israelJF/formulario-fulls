// src/App.jsx
import React, { useState, useEffect } from 'react';

const API = 'http://localhost:3000/api/persons';

export default function App() {
  const initial = { dni: '', nombres: '', apellidos: '', fecha_nac: '', genero: 'M', ciudad: '' };
  const [form, setForm] = useState(initial);
  const [list, setList] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [errors, setErrors] = useState({});

  useEffect(() => { fetchList(); }, []);

  const fetchList = async () => {
    const res = await fetch(API);
    const data = await res.json();
    setList(data);
  };

  const validate = () => {
    const e = {};
    if (!form.dni || form.dni.length < 7) e.dni = 'DNI inválido';
    if (!form.nombres) e.nombres = 'Nombres obligatorios';
    if (!form.apellidos) e.apellidos = 'Apellidos obligatorios';
    if (!form.fecha_nac) e.fecha_nac = 'Fecha es obligatoria';
    if (!form.ciudad) e.ciudad = 'Ciudad es obligatoria';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    const method = editingId ? 'PUT' : 'POST';
    const url = editingId ? `${API}/${editingId}` : API;

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });

    if (res.ok) {
      setForm(initial);
      setEditingId(null);
      fetchList();
    } else {
      const err = await res.json();
      console.error(err);
      alert('Error en servidor: ' + JSON.stringify(err));
    }
  };

  const edit = (p) => { setForm(p); setEditingId(p.id); };
  const remove = async (id) => { if (!confirm('Eliminar?')) return; await fetch(`${API}/${id}`, { method: 'DELETE' }); fetchList(); };

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: 20 }}>
      <h1>Datos de Persona</h1>
      <form onSubmit={submit}>
        <div>
          <label>DNI</label><br />
          <input value={form.dni} onChange={e => setForm({ ...form, dni: e.target.value })} />
          {errors.dni && <div style={{color:'red'}}>{errors.dni}</div>}
        </div>
        <div>
          <label>Nombres</label><br />
          <input value={form.nombres} onChange={e => setForm({ ...form, nombres: e.target.value })} />
          {errors.nombres && <div style={{color:'red'}}>{errors.nombres}</div>}
        </div>
        <div>
          <label>Apellidos</label><br />
          <input value={form.apellidos} onChange={e => setForm({ ...form, apellidos: e.target.value })} />
        </div>
        <div>
          <label>Fecha de nacimiento</label><br />
          <input type="date" value={form.fecha_nac} onChange={e => setForm({ ...form, fecha_nac: e.target.value })} />
          {errors.fecha_nac && <div style={{color:'red'}}>{errors.fecha_nac}</div>}
        </div>
        <div>
          <label>Género</label><br />
          <label><input type="radio" checked={form.genero==='M'} onChange={() => setForm({ ...form, genero: 'M' })} /> Masculino</label>
          <label><input type="radio" checked={form.genero==='F'} onChange={() => setForm({ ...form, genero: 'F' })} /> Femenino</label>
          <label><input type="radio" checked={form.genero==='O'} onChange={() => setForm({ ...form, genero: 'O' })} /> Otro</label>
        </div>
        <div>
          <label>Ciudad</label><br />
          <select value={form.ciudad} onChange={e => setForm({ ...form, ciudad: e.target.value })}>
            <option value="">--Selecciona--</option>
            <option>Manabi</option>
            <option>Guayaquil</option>
            <option>Cuenca</option>
            <option>Otro</option>
          </select>
        </div>
        <div style={{ marginTop: 10 }}>
          <button type="submit">{editingId ? 'Actualizar' : 'Crear'}</button>
          <button type="button" onClick={() => { setForm(initial); setEditingId(null); }} style={{ marginLeft: 8 }}>Limpiar</button>
        </div>
      </form>

      <h2>Registros</h2>
      <table border="1" cellPadding="6">
        <thead>
          <tr><th>ID</th><th>DNI</th><th>Nombre</th><th>Género</th><th>Ciudad</th><th>Acciones</th></tr>
        </thead>
        <tbody>
          {list.map(p => (
            <tr key={p.id}>
              <td>{p.id}</td>
              <td>{p.dni}</td>
              <td>{p.nombres} {p.apellidos}</td>
              <td>{p.genero}</td>
              <td>{p.ciudad}</td>
              <td>
                <button onClick={() => edit(p)}>Editar</button>
                <button onClick={() => remove(p.id)} style={{ marginLeft: 8 }}>Eliminar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
import './style.css'