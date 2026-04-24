# StockPro - Sistema de Gestión de Stock

## 1. Project Overview

**Project Name:** StockPro  
**Type:** Web Application (React + Firebase)  
**Core Functionality:** Sistema de gestión de stock para local de indumentaria con producción propia. Control de inventario de productos terminados, materias primas e insumos en toda la cadena de producción.  
**Target Users:** Personal del local, administradores, costureras.

---

## 2. Funcionalidades Core

### 2.1 Gestión de Productos

- **Catálogo de productos:**
  - Tipos: Remeras, Buzos, Camperas, Pantalones, Gorras, Impresiones, Posters, Llaveros, Otros
  - Cada producto tiene: nombre, tipo, descripción, precio costo, precio venta
  - multiple colores por producto
  - múltiples talles por color

- **Gestión de inventario:**
  - Alta de productos (crear nuevo item en stock)
  - Baja de productos (dar de baja/stock = 0)
  - Movimiento de entrada (compra, producción recibida)
  - Movimiento de salida (venta, envío a producción, pérdida)
  - Stock actual por producto/color/talle

### 2.2 Sistema de Insumos/Materias Primas

- **Insumos:**
  - Tipos de tela, hil大王es, botones, cierres, tintas, otros
  -每个 insumo tiene: nombre, tipo, unidad de medida, stock actual

- **Cadena de producción:**
  - Insumo → Envío a costurera →Recepción de producto terminado
  - Seguimiento de cantidad enviada vs cantidad recibida
  - Registro de etapas: "En stock", "En producción", "Recibido"

### 2.3 Movimientos

- **Registro de movimientos:**
  - Fecha
  - Tipo: Entrada/Salida
  - Producto/Insumo involucrado
  - Cantidad
  - Color (para productos)
  - Talle (para productos)
  - Usuario que registró
  - Notas/Motivo

- **Reportes:**
  -Movimientos por período (fecha inicio - fecha fin)
  -Movimientos por producto
  -Resumen de stock


### 2.4 Autenticación

- **Usuarios Firebase Auth:**
  - Login/Logout
  - Roles: Administrador, Usuario básico
  - Registro de quién hace cada movimiento

### 2.5 firebase Structure

```
StockPro/
├── frontend/          # React + Vite app
├── backend/          # Firebase Functions
└── SPEC.md           # Éste archivo
```

---

## 3. Tech Stack

- **Frontend:** React 18, Vite, TypeScript, React Router, Firebase SDK
- **Backend:** Firebase Functions (Node.js), Firebase Emulator Suite
- **Authentication:** Firebase Auth
- **Database:** Cloud Firestore
- **Hosting:** Firebase Hosting (futuro)

---

## 4. Pasos de Implementación

### Fase 1: Setup y Estructura (Hecho)
- [x] Crear SPEC.md
- [x] Inicializar proyecto Vite + React
- [x] Configurar Firebase
- [x] Crear estructura frontend/backend

### Fase 2: Autenticación
- [ ] Configurar Firebase Auth
- [ ] Crear página de login
- [ ] Proteger rutas con autenticación
- [ ] Crear/emuladores para testing

### Fase 3: Gestión de Productos
- [ ] CRUD de tipos de productos
- [ ] CRUD de productos (con colores y talles)
- [ ] Vista de inventario actual

### Fase 4: Movimientos
- [ ] Registro de entradas
- [ ] Registro de salidas
- [ ] Historial de movimientos
- [ ] Filtros por fecha

### Fase 5: Insumos
- [ ] CRUD de insumos
- [ ] Registro de envío a producción
- [ ] Registro de recepción
- [ ] Seguimiento de cadena

### Fase 6: Dashboard
- [ ] Resumen de stock
- [ ] Últimos movimientos
- [ ] Indicadores básicos

---

## 5. Notas Futuras

- Sistema de ventas integrado con stock
- Reportes PDF/Excel
- Notificaciones de stock bajo
- Integración con proveedores