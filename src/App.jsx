import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import MainLayout from "./layouts/MainLayout";

const LoginPage = lazy(() => import("./pages/LoginPage"));
const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const ProductosPage = lazy(() => import("./pages/ProductosPage"));
const OperariosPage = lazy(() => import("./pages/OperariosPage"));
const OrdenesProduccionPage = lazy(() => import("./pages/OrdenesProduccionPage"));
const EmpaquesPage = lazy(() => import("./pages/EmpaquesPage"));
const InventarioPage = lazy(() => import("./pages/InventarioPage"));
const UsuariosPage = lazy(() => import("./pages/UsuariosPage"));
const ReportesPage = lazy(() => import("./pages/ReportesPage"));
const ConfiguracionPage = lazy(() => import("./pages/ConfiguracionPage"));

function PageLoader() {
  return (
    <div className="loader-page">
      <div className="loader-spinner" />
    </div>
  );
}

function Placeholder({ title }) {
  return (
    <div className="page-header">
      <div className="page-header-left">
        <h2>{title}</h2>
        <p>Modulo en desarrollo</p>
      </div>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <a href="#main-content" className="skip-link">
        Saltar al contenido
      </a>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route path="/" element={
            <ProtectedRoute>
              <MainLayout title="ControlPack" />
            </ProtectedRoute>
          }>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="productos" element={
              <ProtectedRoute adminOnly><ProductosPage /></ProtectedRoute>
            } />
            <Route path="operarios" element={
              <ProtectedRoute adminOnly><OperariosPage /></ProtectedRoute>
            } />
            <Route path="ordenes" element={<OrdenesProduccionPage />} />
            <Route path="empaque" element={<EmpaquesPage />} />
            <Route path="inventario" element={<InventarioPage />} />
            <Route path="usuarios" element={
              <ProtectedRoute adminOnly><UsuariosPage /></ProtectedRoute>
            } />
            <Route path="reportes" element={
              <ProtectedRoute adminOnly><ReportesPage /></ProtectedRoute>
            } />
            <Route path="configuracion" element={
              <ProtectedRoute adminOnly><ConfiguracionPage /></ProtectedRoute>
            } />
          </Route>

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Suspense>
    </AuthProvider>
  );
}

export default App;
