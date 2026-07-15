# ControlPack (Frontend)

Interfaz web de **ControlPack**, un sistema de gestión de producción y empaque para planta industrial. SPA en React que consume la [API de ControlPack](#) para administrar productos, operarios, órdenes de producción, empaques, inventario y reportes, con vistas diferenciadas por rol (Admin / Operario).

## Stack Tecnológico

| Tecnología | Uso |
|---|---|
| React 19 | Framework UI |
| React Router DOM 7 | Enrutamiento client-side |
| Vite 8 | Bundler y dev server |
| Axios 1.18 | Cliente HTTP |
| Recharts 3.9 | Gráficos en Dashboard y Reportes |
| CSS custom (sin Tailwind) | Sistema de diseño en `index.css` |

## Requisitos previos

- Node.js 18 o superior
- El [backend de ControlPack](#) corriendo (local o desplegado)

## Instalación local

```bash
git clone <url-de-este-repo>
cd controlpack-frontend
npm install
```

## Variables de entorno

Copiá `.env.example` a `.env`:

```bash
cp .env.example .env
```

| Variable | Ejemplo | Descripción |
|---|---|---|
| `VITE_API_URL` | `http://localhost:5000/api` | URL base de la API backend. En producción, la URL real de Render. Si se omite, usa `/api` (funciona con el proxy de Vite en desarrollo). |

## Ejecutar en desarrollo

```bash
npm run dev
```

La app queda disponible en `http://localhost:5173`. En desarrollo, Vite hace proxy automático de `/api/*` hacia `http://localhost:5000`, evitando problemas de CORS.

## Build de producción

```bash
npm run build
npm run preview   # para previsualizar el build localmente
```

El build genera archivos estáticos optimizados en `dist/` con code splitting automático (chunks por página, vendor separados para React, Axios y Recharts).

## Funcionalidades principales

- **Autenticación** con JWT, persistido en `localStorage`, con interceptor de Axios que adjunta el token automáticamente y redirige a `/login` en caso de expiración (401). Los errores 403 se propagan al componente que hizo el request para manejarlos localmente (sin hard redirect).
- **Vistas diferenciadas por rol**:
  - **Admin**: acceso completo a Productos, Operarios, Órdenes, Empaques, Inventario, Usuarios, Reportes y Configuración.
  - **Operario**: ve únicamente sus propias Órdenes y Empaques asignados ("Mis Órdenes", "Mis Empaques"), con permisos limitados de edición (solo puede cambiar el estado de una orden, no sus datos).
- **Dashboard** con KPIs personalizados según el rol (el admin ve totales globales, el operario ve solo lo suyo).
- **Reportes** con 5 vistas (Dashboard, Producción, Empaques, Inventario, Operarios), filtros por fecha/estado/producto, gráficos con Recharts, y exportación real a Excel (`.xlsx`) y PDF.
- **Manejo de errores robusto**: banners de error visibles en cada página (sin fallos silenciosos), `ErrorBoundary` global para evitar pantallas en blanco ante errores inesperados, y estados de carga con *skeletons* en lugar de vacíos abruptos.
- **Formulario de Empaque** con autocompletado de producto y cantidad desde la orden asociada (no editables manualmente, para mantener consistencia con la orden de producción).
- **Soft delete** para operarios con órdenes históricas: se desactivan en vez de eliminarse, preservando la integridad referencial.

## Estructura del proyecto

```
frontend/
├── index.html                # HTML base
├── vite.config.js            # Proxy de desarrollo, code splitting
├── .env.example              # Template de variables de entorno
├── src/
│   ├── main.jsx              # Entry point
│   ├── App.jsx               # Rutas + React.lazy
│   ├── index.css             # Sistema de diseño completo (variables, componentes, utilidades)
│   ├── contexts/
│   │   └── AuthContext.jsx   # Estado global de autenticación y rol
│   ├── services/
│   │   └── api.js            # Instancia de Axios + interceptores JWT
│   ├── layouts/
│   │   └── MainLayout.jsx    # Sidebar + Navbar + ErrorBoundary
│   ├── components/
│   │   ├── common/           # Sidebar, Navbar, Card, ConfirmModal, EmptyState, ErrorBoundary, Loader, Skeleton
│   │   ├── auth/             # ProtectedRoute (guard de autenticación y admin)
│   │   ├── productos/        # ProductoForm, ProductoModal, ConfirmDialog
│   │   ├── operarios/        # OperarioForm, OperarioModal, OperarioTable
│   │   ├── ordenes/          # OrdenProduccionForm, OrdenProduccionModal, OrdenProduccionTable, ConfirmDialog
│   │   ├── empaques/         # EmpaqueForm, EmpaqueModal, EmpaqueTable, ConfirmDialog
│   │   └── inventario/       # MovimientoTable
│   └── pages/                # Páginas (cargadas con React.lazy)
│       ├── LoginPage.jsx
│       ├── DashboardPage.jsx
│       ├── ProductosPage.jsx
│       ├── OperariosPage.jsx
│       ├── OrdenesProduccionPage.jsx
│       ├── EmpaquesPage.jsx
│       ├── InventarioPage.jsx
│       ├── UsuariosPage.jsx
│       ├── ReportesPage.jsx
│       └── ConfiguracionPage.jsx
```

## Roles y permisos (resumen visual)

| Sección | Admin | Operario |
|---|---|---|
| Dashboard | Estadísticas globales | Estadísticas propias |
| Productos | Ver + gestionar | Solo ver |
| Operarios | Ver + gestionar | Sin acceso |
| Órdenes de Producción | Ver + crear + gestionar todas | Ver y cambiar estado solo de las propias; no puede crear |
| Empaques | Ver + gestionar todos | Ver y gestionar solo los de sus órdenes |
| Inventario | Completo | Completo |
| Usuarios | Gestión completa | Sin acceso |
| Reportes | Ver + exportar | Solo ver |
| Configuración | Ver + editar | Sin acceso |

## Despliegue (Vercel)

1. Importar este repositorio en Vercel.
2. Framework preset: **Vite**.
3. **Build Command**: `npm run build`
4. **Output Directory**: `dist`
5. Configurar la variable de entorno `VITE_API_URL` apuntando a la URL del backend en Render.
6. Una vez desplegado, actualizar `FRONTEND_URL` en el backend con el dominio final de Vercel (para CORS).

## Notas de mantenimiento

- El diseño usa CSS custom en `index.css`, sin Tailwind ni CSS-in-JS — mantené la consistencia de variables (`var(--gray-500)`, `var(--blue-500)`, etc.) al agregar nuevos componentes.
- Todas las páginas se cargan con `React.lazy()` en `App.jsx` — no importar páginas directamente.
- Nunca usar `localStorage`/`sessionStorage` fuera del manejo de JWT ya existente sin evaluar el impacto en seguridad.
- Los componentes de cada módulo (productos, ordenes, empaques, etc.) tienen su propio `ConfirmDialog`. Si necesitás un modal de confirmación genérico, usá `components/common/ConfirmModal.jsx` que soporta `confirmLabel` para texto personalizado.
