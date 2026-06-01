
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// Carta inicial del restaurante
let carta = [
  { id: 1, nombre: 'Cabrito al horno',     categoria: 'Platos de fondo', precio: 25.00, disponible: true },
  { id: 2, nombre: 'Arroz con pato',       categoria: 'Platos de fondo', precio: 25.00, disponible: true },
  { id: 3, nombre: 'Ceviche clásico',      categoria: 'Entradas',        precio: 25.00, disponible: true },
  { id: 4, nombre: 'Lomo saltado',         categoria: 'Platos de fondo', precio: 25.00, disponible: true },
  { id: 5, nombre: 'Sopa criolla',         categoria: 'Sopas',           precio: 25.00, disponible: true },
  { id: 6, nombre: 'Chicharrón de cerdo',  categoria: 'Entradas',        precio: 25.00, disponible: true },
  { id: 7, nombre: 'Causa limeña',         categoria: 'Entradas',        precio: 25.00, disponible: true },
  { id: 8, nombre: 'Arroz con leche',      categoria: 'Postres',         precio: 25.00, disponible: true },
  { id: 9, nombre: 'Chicha morada',        categoria: 'Bebidas',         precio:  25.00, disponible: true },
  { id: 10, nombre: 'Inca Kola',           categoria: 'Bebidas',         precio:  25.00, disponible: true },
];

let nextId = 11;

// GET toda la carta
app.get('/carta', (req, res) => {
  res.json({ ok: true, carta });
});

// GET un plato específico
app.get('/carta/:id', (req, res) => {
  const plato = carta.find(p => p.id === parseInt(req.params.id));
  if (!plato) return res.status(404).json({ ok: false, mensaje: 'Plato no encontrado' });
  res.json({ ok: true, plato });
});

// POST agregar nuevo plato a la carta
app.post('/carta', (req, res) => {
  const { nombre, categoria, precio, disponible } = req.body;
  if (!nombre || !precio)
    return res.status(400).json({ ok: false, mensaje: 'Nombre y precio son obligatorios' });

  const nuevo = {
    id: nextId++,
    nombre,
    categoria: categoria || 'Sin categoría',
    precio: parseFloat(precio),
    disponible: disponible !== undefined ? disponible : true
  };
  carta.push(nuevo);
  res.status(201).json({ ok: true, mensaje: 'Plato agregado a la carta', plato: nuevo });
});

// PUT actualizar precio o disponibilidad
app.put('/carta/:id', (req, res) => {
  const plato = carta.find(p => p.id === parseInt(req.params.id));
  if (!plato) return res.status(404).json({ ok: false, mensaje: 'Plato no encontrado' });

  const { nombre, categoria, precio, disponible } = req.body;
  if (nombre !== undefined)     plato.nombre = nombre;
  if (categoria !== undefined)  plato.categoria = categoria;
  if (precio !== undefined)     plato.precio = parseFloat(precio);
  if (disponible !== undefined) plato.disponible = disponible;

  res.json({ ok: true, mensaje: 'Plato actualizado', plato });
});

// DELETE eliminar plato
app.delete('/carta/:id', (req, res) => {
  const idx = carta.findIndex(p => p.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ ok: false, mensaje: 'Plato no encontrado' });

  const eliminado = carta.splice(idx, 1)[0];
  res.json({ ok: true, mensaje: `Plato "${eliminado.nombre}" eliminado` });
});

app.listen(PORT, () => {
  console.log(`\n🍴  SERVER 2 - CARTA corriendo en http://localhost:${PORT}`);
  console.log(`   GET    /carta       → lista todos los platos`);
  console.log(`   GET    /carta/:id   → detalle de un plato`);
  console.log(`   POST   /carta       → agregar plato a la carta`);
  console.log(`   PUT    /carta/:id   → actualizar plato`);
  console.log(`   DELETE /carta/:id   → eliminar plato\n`);
});
