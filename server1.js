// ============================================
// SERVER 1 - SERVIDOR DE MESAS (Puerto 3000)
// ============================================
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Estado de las mesas (10 mesas)
let mesas = [];
for (let i = 1; i <= 10; i++) {
  mesas.push({
    id: i,
    numero: i,
    estado: 'libre',       // libre | ocupada
    capacidad: i <= 4 ? 4 : i <= 8 ? 6 : 8,
    clientes: [],          // lista de nombres de clientes
    pedidos: [],           // { clienteId, platoId, platNombre, precio }
    horaApertura: null
  });
}

// GET todas las mesas
app.get('/mesas', (req, res) => {
  res.json({ ok: true, mesas });
});

// GET una mesa específica
app.get('/mesas/:id', (req, res) => {
  const mesa = mesas.find(m => m.id === parseInt(req.params.id));
  if (!mesa) return res.status(404).json({ ok: false, mensaje: 'Mesa no encontrada' });
  res.json({ ok: true, mesa });
});

// POST registrar clientes a una mesa
app.post('/mesas/:id/registrar', (req, res) => {
  const mesa = mesas.find(m => m.id === parseInt(req.params.id));
  if (!mesa) return res.status(404).json({ ok: false, mensaje: 'Mesa no encontrada' });
  if (mesa.estado === 'ocupada') return res.status(400).json({ ok: false, mensaje: 'Mesa ya está ocupada' });

  const { clientes } = req.body; // array de strings con nombres
  if (!clientes || clientes.length === 0)
    return res.status(400).json({ ok: false, mensaje: 'Debe ingresar al menos un cliente' });

  mesa.estado = 'ocupada';
  mesa.clientes = clientes.map((nombre, idx) => ({ id: idx + 1, nombre }));
  mesa.pedidos = [];
  mesa.horaApertura = new Date().toISOString();

  res.json({ ok: true, mensaje: `Mesa ${mesa.numero} registrada con ${clientes.length} clientes`, mesa });
});

// POST agregar pedido a la mesa
app.post('/mesas/:id/pedido', (req, res) => {
  const mesa = mesas.find(m => m.id === parseInt(req.params.id));
  if (!mesa) return res.status(404).json({ ok: false, mensaje: 'Mesa no encontrada' });
  if (mesa.estado !== 'ocupada') return res.status(400).json({ ok: false, mensaje: 'Mesa no está ocupada' });

  const { clienteId, platoId, platoNombre, precio } = req.body;
  mesa.pedidos.push({ clienteId, platoId, platoNombre, precio: parseFloat(precio) });

  res.json({ ok: true, mensaje: 'Pedido agregado', pedidos: mesa.pedidos });
});

// POST retirar clientes que pagaron (cuenta parcial)
// Body: { clienteIds: [1, 2], pedidoIndices: [0, 1] }
app.post('/mesas/:id/retirar-clientes', (req, res) => {
  const mesa = mesas.find(m => m.id === parseInt(req.params.id));
  if (!mesa) return res.status(404).json({ ok: false, mensaje: 'Mesa no encontrada' });

  const { clienteIds, pedidoIndices } = req.body;

  // Eliminar pedidos por índice (de mayor a menor para no alterar índices)
  if (pedidoIndices && pedidoIndices.length > 0) {
    const sorted = [...pedidoIndices].sort((a, b) => b - a);
    sorted.forEach(i => { if (i >= 0 && i < mesa.pedidos.length) mesa.pedidos.splice(i, 1); });
  }

  // Quitar clientes
  const nombresRetirados = [];
  if (clienteIds && clienteIds.length > 0) {
    mesa.clientes.forEach(c => { if (clienteIds.includes(c.id)) nombresRetirados.push(c.nombre); });
    mesa.clientes = mesa.clientes.filter(c => !clienteIds.includes(c.id));
  }

  // Si no quedan clientes → liberar mesa
  if (mesa.clientes.length === 0) {
    mesa.estado = 'libre';
    mesa.pedidos = [];
    mesa.horaApertura = null;
  }

  res.json({ ok: true, mensaje: nombresRetirados.join(', ') + ' retirado(s) de la mesa', mesa });
});

// DELETE liberar mesa (al cerrar cuenta)
app.delete('/mesas/:id/liberar', (req, res) => {
  const mesa = mesas.find(m => m.id === parseInt(req.params.id));
  if (!mesa) return res.status(404).json({ ok: false, mensaje: 'Mesa no encontrada' });

  mesa.estado = 'libre';
  mesa.clientes = [];
  mesa.pedidos = [];
  mesa.horaApertura = null;

  res.json({ ok: true, mensaje: `Mesa ${mesa.numero} liberada` });
});

app.listen(PORT, () => {
  console.log(`\n🍽️  SERVER 1 - MESAS corriendo en http://localhost:${PORT}`);
  console.log(`   GET  /mesas              → lista todas las mesas`);
  console.log(`   GET  /mesas/:id          → detalle de una mesa`);
  console.log(`   POST /mesas/:id/registrar → registrar clientes`);
  console.log(`   POST /mesas/:id/pedido    → agregar pedido`);
  console.log(`   DEL  /mesas/:id/liberar   → liberar mesa\n`);
});