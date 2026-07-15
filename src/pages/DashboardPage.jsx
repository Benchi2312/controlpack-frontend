import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import Card from "../components/common/Card";
import { KpiSkeleton, SectionSkeleton, KpiCardSkeleton, FadeIn } from "../components/common/Skeleton";
import { useAuth } from "../contexts/AuthContext";

function estadoBadge(estado) {
  const map = {
    Pendiente: "badge-yellow",
    "En proceso": "badge-blue",
    Finalizada: "badge-green",
    Cancelada: "badge-red",
    Empacado: "badge-green",
  };
  return <span className={`badge ${map[estado] || "badge-gray"}`}>{estado}</span>;
}

function formatTimeAgo(iso) {
  if (!iso) return "";
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Hace un momento";
  if (mins < 60) return `Hace ${mins} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `Hace ${hours}h`;
  const days = Math.floor(hours / 24);
  return `Hace ${days}d`;
}

function MiniTableSkeleton({ cols, rows }) {
  return (
    <div style={{ padding: 0 }}>
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="skeleton-table-row">
          {Array.from({ length: cols }).map((_, c) => (
            <div key={c} className="skeleton skeleton-cell" style={{ flex: c === cols - 1 ? 0.6 : 1 }} />
          ))}
        </div>
      ))}
    </div>
  );
}

function ActivitySkeleton() {
  return (
    <div className="activity-list">
      {Array.from({ length: 4 }).map((_, i) => (
        <div className="skeleton-activity-item" key={i}>
          <div className="skeleton skeleton-dot" />
          <div className="skeleton-activity-content">
            <div className="skeleton skeleton-activity-line" />
            <div className="skeleton skeleton-activity-line" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function DashboardPage() {
  const { isAdmin } = useAuth();
  const [dashLoading, setDashLoading] = useState(true);
  const [ordenesLoading, setOrdenesLoading] = useState(true);
  const [stockLoading, setStockLoading] = useState(true);
  const [actividadLoading, setActividadLoading] = useState(true);

  const [dashData, setDashData] = useState(null);
  const [ordenes, setOrdenes] = useState([]);
  const [stockBajo, setStockBajo] = useState([]);
  const [actividad, setActividad] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboard = async () => {
      setDashLoading(true);
      setOrdenesLoading(true);
      setStockLoading(true);
      setActividadLoading(true);
      setError(null);

      const pMap = {};
      const oMap = {};

      try {
        const baseCalls = [
          api.get("/productos"),
        ];
        if (isAdmin) baseCalls.unshift(api.get("/reportes/dashboard"), api.get("/operarios"));

        const baseResults = await Promise.allSettled(baseCalls);

        let idx = 0;
        if (isAdmin) {
          const dashResult = baseResults[idx++];
          if (dashResult.status === "fulfilled") setDashData(dashResult.value.data);
          const oprResult = baseResults[idx++];
          if (oprResult.status === "fulfilled") {
            oprResult.value.data.forEach((o) => { oMap[o.id] = o; });
          }
        }
        const prodResult = baseResults[idx];
        if (prodResult.status === "fulfilled") {
          prodResult.value.data.forEach((p) => { pMap[p.id] = p; });
          setStockBajo(prodResult.value.data.filter((p) => p.stock < 100).slice(0, 5));
        }
      } catch {
        setError("No se pudieron cargar los datos del dashboard. Intenta de nuevo.");
      } finally {
        setDashLoading(false);
        setStockLoading(false);
      }

      try {
        const secCalls = [api.get("/ordenes")];
        if (isAdmin) secCalls.push(api.get("/inventario/movimientos"));
        const secResults = await Promise.allSettled(secCalls);

        if (secResults[0].status === "fulfilled") {
          const ordenesConNombres = secResults[0].value.data.slice(0, 5).map((o) => ({
            ...o,
            producto_nombre: pMap[o.producto_id]?.nombre || "\u2014",
            operario_nombre: oMap[o.operario_id]?.nombre || "\u2014",
          }));
          setOrdenes(ordenesConNombres);
        }
        if (isAdmin && secResults[1]?.status === "fulfilled") setActividad(secResults[1].value.data.slice(0, 5));
      } catch {
        // Already handled by individual loading states
      } finally {
        setOrdenesLoading(false);
        setActividadLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  const stats = dashData || { total_productos: 0, total_operarios: 0, ordenes_pendientes: 0, ordenes_proceso: 0, empaques_pendientes: 0, productos_stock_bajo: 0 };

  const kpis = dashData
    ? [
        { color: "blue", value: String(stats.total_productos), label: "Productos registrados", icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" /></svg> },
        ...(isAdmin ? [{ color: "green", value: String(stats.total_operarios), label: "Operarios activos", icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg> }] : []),
        { color: "yellow", value: String(stats.ordenes_pendientes || 0), label: isAdmin ? "Ordenes pendientes" : "Mis ordenes pendientes", icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg> },
        { color: "blue", value: String(stats.ordenes_proceso || 0), label: isAdmin ? "Ordenes en proceso" : "Mis ordenes en proceso", icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg> },
        { color: "orange", value: String(stats.empaques_pendientes), label: isAdmin ? "Empaques pendientes" : "Mis empaques pendientes", icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16.5 9.4 7.55 4.24" /><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" /></svg> },
        { color: "red", value: String(stats.productos_stock_bajo), label: "Productos stock bajo", icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg> },
      ]
    : [];

  return (
    <>
      <div className="page-header">
        <div className="page-header-left">
          <h2>Dashboard</h2>
          <p>{isAdmin ? "Vista general del sistema de produccion" : "Resumen de tu actividad"}</p>
        </div>
      </div>

      {error && (
        <div style={{ padding: "16px", marginBottom: "16px", borderRadius: "8px", background: "var(--red-50)", border: "1px solid var(--red-200)", color: "var(--red-600)" }}>
          {error}
        </div>
      )}

      <div className="kpi-grid">
        {dashLoading
          ? Array.from({ length: 5 }).map((_, i) => <KpiCardSkeleton key={i} />)
          : kpis.map((kpi) => <Card key={kpi.label} {...kpi} />)
        }
      </div>

      <div className="dashboard-grid">
        <div className="section-card">
          <div className="section-header">
            <h3>{isAdmin ? "Ultimas Ordenes" : "Mis Ultimas Ordenes"}</h3>
            {!ordenesLoading && ordenes.length > 0 && <Link to="/ordenes">Ver todas</Link>}
          </div>
          <div className="section-body">
            {ordenesLoading ? (
              <MiniTableSkeleton cols={4} rows={5} />
            ) : (
              <table className="mini-table">
                <thead>
                  <tr>
                    <th>Codigo</th>
                    <th>Producto</th>
                    <th>Cant.</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {ordenes.length === 0 ? (
                    <tr><td colSpan="4" style={{ textAlign: "center", padding: "20px", color: "var(--gray-400)" }}>No hay ordenes registradas.</td></tr>
                  ) : (
                    ordenes.map((o) => (
                      <tr key={o.id}>
                        <td><strong>{o.codigo}</strong></td>
                        <td>{o.producto_nombre}</td>
                        <td>{o.cantidad}</td>
                        <td>{estadoBadge(o.estado)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div className="section-card">
          <div className="section-header">
            <h3>Stock Bajo</h3>
            {!stockLoading && stockBajo.length > 0 && <Link to="/inventario">Ver inventario</Link>}
          </div>
          <div className="section-body">
            {stockLoading ? (
              <MiniTableSkeleton cols={3} rows={5} />
            ) : (
              <table className="mini-table">
                <thead>
                  <tr>
                    <th>Producto</th>
                    <th>Stock</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {stockBajo.length === 0 ? (
                    <tr><td colSpan="3" style={{ textAlign: "center", padding: "20px", color: "var(--gray-400)" }}>No hay productos con stock bajo.</td></tr>
                  ) : (
                    stockBajo.map((p) => (
                      <tr key={p.id}>
                        <td><strong>{p.nombre}</strong></td>
                        <td>{p.stock}</td>
                        <td><span className="badge badge-red">Bajo</span></td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div className="section-card" style={{ gridColumn: "1 / -1" }}>
          <div className="section-header">
            <h3>Actividad Reciente</h3>
            {!actividadLoading && actividad.length > 0 && <Link to="/inventario">Ver historial</Link>}
          </div>
          <div className="section-body">
            {actividadLoading ? (
              <ActivitySkeleton />
            ) : (
              <div className="activity-list">
                {actividad.length === 0 ? (
                  <div style={{ padding: "24px", textAlign: "center", color: "var(--gray-400)" }}>No hay actividad reciente.</div>
                ) : (
                  actividad.map((a) => {
                    const dotColor = a.tipo === "entrada" ? "green" : a.tipo === "salida" ? "red" : "yellow";
                    return (
                      <div className="activity-item" key={a.id}>
                        <div className={`activity-dot ${dotColor}`} />
                        <div className="activity-content">
                          <div className="activity-text">
                            <strong>{a.producto_nombre || "Producto"}</strong> — {a.tipo} de <strong>{a.cantidad}</strong> unidades
                            {a.notas && <span style={{ color: "var(--gray-400)" }}> ({a.notas})</span>}
                          </div>
                          <div className="activity-time">{formatTimeAgo(a.created_at)}</div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
