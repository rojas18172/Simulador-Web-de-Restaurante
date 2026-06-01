
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3002;

app.use(cors());
app.use(express.json());

const IGV = 0.105; // 10.5%

// Historial de tickets generados
let historialTickets = [];
let ticketCounter = 1;


// -----------------------------------------------
app.post('/cuenta/calcular', (req, res) => {
  const { pedidos, modoDocumento } = req.body;
  if (!pedidos || pedidos.length === 0)
    return res.status(400).json({ ok: false, mensaje: 'Sin pedidos para calcular' });

  const subtotal = pedidos.reduce((sum, p) => sum + parseFloat(p.precio), 0);

  let igvMonto = 0;
  let total = subtotal;

  if (modoDocumento === 'boleta') {
    igvMonto = +(subtotal * IGV).toFixed(2);
    total    = +(subtotal + igvMonto).toFixed(2);
  } else {
    total = +subtotal.toFixed(2);
  }

  res.json({
    ok: true,
    subtotal: +subtotal.toFixed(2),
    igvPorcentaje: modoDocumento === 'boleta' ? `${IGV * 100}%` : null,
    igvMonto: modoDocumento === 'boleta' ? igvMonto : null,
    total,
    modoDocumento: modoDocumento || 'ticket'
  });
});

// -----------------------------------------------
// GENERAR TICKET DE CUENTA SEPARADA (sin IGV, puede tener propina)
// POST /cuenta/ticket
// Body: { mesa, pedidos:[{platoNombre,precio}], propina: {tipo:'porcentaje'|'fijo'|'ninguna', valor:number} }
// -----------------------------------------------
app.post('/cuenta/ticket', (req, res) => {
  const { mesa, pedidos, propina } = req.body;
  if (!pedidos || pedidos.length === 0)
    return res.status(400).json({ ok: false, mensaje: 'Sin pedidos' });

  const subtotal = pedidos.reduce((sum, p) => sum + parseFloat(p.precio), 0);
  let propinaMonto = 0;
  let propinaDescripcion = 'Sin propina';

  if (propina) {
    if (propina.tipo === 'porcentaje' && propina.valor > 0) {
      propinaMonto = +(subtotal * (propina.valor / 100)).toFixed(2);
      propinaDescripcion = `${propina.valor}% de propina`;
    } else if (propina.tipo === 'fijo' && propina.valor > 0) {
      propinaMonto = +parseFloat(propina.valor).toFixed(2);
      propinaDescripcion = `Propina fija S/ ${propinaMonto.toFixed(2)}`;
    }
  }

  const total = +(subtotal + propinaMonto).toFixed(2);
  const numTicket = `TKT-${String(ticketCounter++).padStart(4, '0')}`;
  const fecha = new Date().toLocaleString('es-PE', { timeZone: 'America/Lima' });

  const ticket = {
    numero: numTicket,
    tipo: 'TICKET',
    fecha,
    mesa: mesa || 'N/A',
    pedidos,
    subtotal: +subtotal.toFixed(2),
    propinaMonto,
    propinaDescripcion,
    igv: null,
    total
  };

  historialTickets.push(ticket);
  res.status(201).json({ ok: true, ticket });
});

// -----------------------------------------------
// GENERAR BOLETA (con IGV, sin propina normalmente)
// POST /cuenta/boleta
// Body: { mesa, pedidos:[{platoNombre,precio}], propina: {tipo, valor} }
// -----------------------------------------------
app.post('/cuenta/boleta', (req, res) => {
  const { mesa, pedidos, propina } = req.body;
  if (!pedidos || pedidos.length === 0)
    return res.status(400).json({ ok: false, mensaje: 'Sin pedidos' });

  const subtotal = pedidos.reduce((sum, p) => sum + parseFloat(p.precio), 0);
  const igvMonto = +(subtotal * IGV).toFixed(2);

  let propinaMonto = 0;
  let propinaDescripcion = 'Sin propina';
  if (propina) {
    if (propina.tipo === 'porcentaje' && propina.valor > 0) {
      propinaMonto = +(subtotal * (propina.valor / 100)).toFixed(2);
      propinaDescripcion = `${propina.valor}% de propina`;
    } else if (propina.tipo === 'fijo' && propina.valor > 0) {
      propinaMonto = +parseFloat(propina.valor).toFixed(2);
      propinaDescripcion = `Propina fija S/ ${propinaMonto.toFixed(2)}`;
    }
  }

  const total = +(subtotal + igvMonto + propinaMonto).toFixed(2);
  const numTicket = `BOL-${String(ticketCounter++).padStart(4, '0')}`;
  const fecha = new Date().toLocaleString('es-PE', { timeZone: 'America/Lima' });

  const boleta = {
    numero: numTicket,
    tipo: 'BOLETA',
    fecha,
    mesa: mesa || 'N/A',
    pedidos,
    subtotal: +subtotal.toFixed(2),
    igvPorcentaje: `${IGV * 100}%`,
    igvMonto,
    propinaMonto,
    propinaDescripcion,
    total
  };

  historialTickets.push(boleta);
  res.status(201).json({ ok: true, boleta });
});

// GET historial de todos los documentos emitidos
app.get('/cuenta/historial', (req, res) => {
  const totalRecaudado  = historialTickets.reduce((s, t) => s + t.total, 0);
  const totalPropinas   = historialTickets.reduce((s, t) => s + (t.propinaMonto || 0), 0);
  const totalIGV        = historialTickets.reduce((s, t) => s + (t.igvMonto || 0), 0);
  res.json({
    ok: true,
    documentos: historialTickets,
    resumen: {
      totalDocumentos: historialTickets.length,
      totalRecaudado:  +totalRecaudado.toFixed(2),
      totalPropinas:   +totalPropinas.toFixed(2),
      totalIGV:        +totalIGV.toFixed(2)
    }
  });
});
// DELETE limpiar historial
app.delete('/cuenta/historial', (req, res) => {
  historialTickets = [];
  ticketCounter = 1;
  res.json({ ok: true, mensaje: 'Historial limpiado' });
});

app.listen(PORT, () => {
  console.log(`\n💳  SERVER 3 - CUENTAS corriendo en http://localhost:${PORT}`);
  console.log(`   POST /cuenta/calcular   → calcular cuenta`);
  console.log(`   POST /cuenta/ticket     → emitir ticket (sin IGV)`);
  console.log(`   POST /cuenta/boleta     → emitir boleta (con IGV 10.5%)`);
  console.log(`   GET  /cuenta/historial  → ver todos los documentos emitidos\n`);
});
