# 🍽 Sistema de Restaurante - Node.js

Sistema completo de restaurante con 3 servidores independientes.

## 📦 Instalación

```bash
npm install
```

## 🚀 Ejecutar los servidores

Abre **3 terminales** distintas:

```bash
# Terminal 1 - Servidor de Mesas
node server1.js

# Terminal 2 - Servidor de Carta
node server2.js

# Terminal 3 - Servidor de Cuentas y Pagos
node server3.js
```

Luego abre `index.html` en tu navegador (doble clic o con Live Server en VS Code).

---

## 🖥 Servidores

| Servidor | Puerto | Función |
|----------|--------|---------|
| server1.js | 3000 | Gestión de Mesas |
| server2.js | 3001 | Carta / Menú |
| server3.js | 3002 | Cuentas, Tickets, Boletas |

---

## 📋 Endpoints

### SERVER 1 - Mesas (puerto 3000)
- `GET  /mesas`                  → Lista todas las mesas
- `GET  /mesas/:id`              → Detalle de una mesa
- `POST /mesas/:id/registrar`    → Registrar clientes `{ clientes: ["Ana","Juan"] }`
- `POST /mesas/:id/pedido`       → Agregar pedido `{ clienteId, platoId, platoNombre, precio }`
- `DEL  /mesas/:id/liberar`      → Liberar mesa

### SERVER 2 - Carta (puerto 3001)
- `GET    /carta`       → Lista todos los platos
- `GET    /carta/:id`   → Detalle de un plato
- `POST   /carta`       → Agregar plato `{ nombre, categoria, precio }`
- `PUT    /carta/:id`   → Actualizar plato `{ precio, disponible }`
- `DELETE /carta/:id`   → Eliminar plato

### SERVER 3 - Cuentas (puerto 3002)
- `POST /cuenta/calcular`  → Previsualizar cuenta
- `POST /cuenta/ticket`    → Emitir ticket (sin IGV)
- `POST /cuenta/boleta`    → Emitir boleta (con IGV 10.5%)
- `GET  /cuenta/historial` → Ver todos los comprobantes emitidos

---

## 🎓 Caso del Examen

Mesa con 10 personas → registrar 10 clientes en una mesa

1. **3 personas se van primero** → Emitir TICKET para cabrito, arroz con pato, ceviche. Sin propina.
2. **2 personas se van** → Emitir TICKET con propina del 15%.
3. **3 personas se van** → Emitir BOLETA (con IGV 10.5%) sin propina.
4. **2 últimas personas** → Emitir TICKET con propina fija (monto que decidan).

En **Historial** se ve el resumen: total recaudado, total en propinas, total IGV.
