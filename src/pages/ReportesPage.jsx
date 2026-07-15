import { useState, useEffect, useCallback, useMemo } from "react";
import api from "../services/api";
import { KpiCardSkeleton, ChartSkeleton, FadeIn } from "../components/common/Skeleton";
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell,
} from "recharts";

const COLORS = ["#2563eb", "#22c55e", "#eab308", "#ef4444", "#f97316", "#8b5cf6", "#06b6d4", "#ec4899"];
const TABS = ["Dashboard", "Produccion", "Empaques", "Inventario", "Operarios"];

function KPICard({ value, label, color }) {
  return (
    <div className="kpi-card">
      <div className={`kpi-icon ${color}`}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /></svg>
      </div>
      <div className="kpi-info">
        <div className="kpi-value">{value}</div>
        <div className="kpi-label">{label}</div>
      </div>
    </div>
  );
}

export default function ReportesPage() {
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [exportingExcel, setExportingExcel] = useState(false);
  const [exportingPDF, setExportingPDF] = useState(false);
  const [exportError, setExportError] = useState(null);

  const [filtros, setFiltros] = useState({
    fecha_desde: "",
    fecha_hasta: "",
    operario: "",
    producto: "",
    estado: "",
  });

  const [productos, setProductos] = useState([]);
  const [operarios, setOperarios] = useState([]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [resProd, resOpr] = await Promise.all([
        api.get("/productos"),
        api.get("/operarios"),
      ]);
      setProductos(resProd.data);
      setOperarios(resOpr.data);
    } catch {}
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    const loadTab = async () => {
      setLoading(true);
      try {
        if (activeTab === "Dashboard") {
          const res = await api.get("/reportes/dashboard");
          setData(res.data);
        } else if (activeTab === "Produccion") {
          const params = {};
          if (filtros.fecha_desde) params.fecha_desde = filtros.fecha_desde;
          if (filtros.fecha_hasta) params.fecha_hasta = filtros.fecha_hasta;
          if (filtros.operario) params.operario = filtros.operario;
          if (filtros.producto) params.producto = filtros.producto;
          if (filtros.estado) params.estado = filtros.estado;
          const res = await api.get("/reportes/produccion", { params });
          setData(res.data);
        } else if (activeTab === "Empaques") {
          const params = {};
          if (filtros.fecha_desde) params.fecha_desde = filtros.fecha_desde;
          if (filtros.fecha_hasta) params.fecha_hasta = filtros.fecha_hasta;
          if (filtros.estado) params.estado = filtros.estado;
          if (filtros.producto) params.producto = filtros.producto;
          const res = await api.get("/reportes/empaques", { params });
          setData(res.data);
        } else if (activeTab === "Inventario") {
          const res = await api.get("/reportes/inventario");
          setData(res.data);
        } else if (activeTab === "Operarios") {
          const res = await api.get("/reportes/operarios");
          setData(res.data);
        }
      } catch {
        setData(null);
      } finally {
        setLoading(false);
      }
    };
    loadTab();
  }, [activeTab, filtros]);

  const handleFiltro = (campo, valor) => {
    setFiltros((prev) => ({ ...prev, [campo]: valor }));
  };

  const buildParams = useCallback(() => {
    const params = { tipo: activeTab.toLowerCase() };
    if (filtros.fecha_desde) params.fecha_desde = filtros.fecha_desde;
    if (filtros.fecha_hasta) params.fecha_hasta = filtros.fecha_hasta;
    if (filtros.operario) params.operario = filtros.operario;
    if (filtros.producto) params.producto = filtros.producto;
    if (filtros.estado) params.estado = filtros.estado;
    return params;
  }, [activeTab, filtros]);

  const downloadBlob = useCallback(async (url, filename) => {
    const res = await api.get(url, { responseType: "blob" });
    const blobUrl = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement("a");
    link.href = blobUrl;
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(blobUrl);
  }, []);

  const exportExcel = useCallback(async () => {
    setExportingExcel(true);
    setExportError(null);
    try {
      const qs = new URLSearchParams(buildParams()).toString();
      await downloadBlob(`/reportes/export/excel?${qs}`, `reporte_${activeTab.toLowerCase()}_${new Date().toISOString().slice(0, 10)}.xlsx`);
    } catch {
      setExportError("Error al generar el archivo Excel. Intenta de nuevo.");
    } finally {
      setExportingExcel(false);
    }
  }, [activeTab, buildParams, downloadBlob]);

  const exportPDF = useCallback(async () => {
    setExportingPDF(true);
    setExportError(null);
    try {
      const qs = new URLSearchParams(buildParams()).toString();
      await downloadBlob(`/reportes/export/pdf?${qs}`, `reporte_${activeTab.toLowerCase()}_${new Date().toISOString().slice(0, 10)}.pdf`);
    } catch {
      setExportError("Error al generar el archivo PDF. Intenta de nuevo.");
    } finally {
      setExportingPDF(false);
    }
  }, [activeTab, buildParams, downloadBlob]);

  const showFilters = activeTab !== "Dashboard" && activeTab !== "Inventario" && activeTab !== "Operarios";

  return (
    <>
      <div className="page-header">
        <div className="page-header-left">
          <h2>Reportes</h2>
          <p>Analisis e informes del sistema de produccion</p>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <button className="btn btn-blue btn-sm" onClick={exportExcel} disabled={exportingExcel}>
            {exportingExcel ? (
              <><span className="spinner-small" />Generando...</>
            ) : (
              <><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>Excel</>
            )}
          </button>
          <button className="btn btn-edit btn-sm" onClick={exportPDF} disabled={exportingPDF}>
            {exportingPDF ? (
              <><span className="spinner-small" />Generando...</>
            ) : (
              <><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>PDF</>
            )}
          </button>
        </div>
      </div>

      {exportError && (
        <div style={{ padding: "12px 16px", marginBottom: "12px", borderRadius: "8px", background: "var(--red-50)", border: "1px solid var(--red-200)", color: "var(--red-600)", fontSize: "0.875rem" }}>
          {exportError}
        </div>
      )}

      <div className="tabs-container">
        {TABS.map((tab) => (
          <button
            key={tab}
            className={`tab-btn ${activeTab === tab ? "active" : ""}`}
            onClick={() => {
              setActiveTab(tab);
              setData(null);
              setLoading(true);
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {showFilters && (
        <div className="report-filters">
          <div className="filter-group">
            <label>Desde</label>
            <input type="date" value={filtros.fecha_desde} onChange={(e) => handleFiltro("fecha_desde", e.target.value)} />
          </div>
          <div className="filter-group">
            <label>Hasta</label>
            <input type="date" value={filtros.fecha_hasta} onChange={(e) => handleFiltro("fecha_hasta", e.target.value)} />
          </div>
          {activeTab === "Produccion" && (
            <>
              <div className="filter-group">
                <label>Operario</label>
                <select value={filtros.operario} onChange={(e) => handleFiltro("operario", e.target.value)}>
                  <option value="">Todos</option>
                  {operarios.map((o) => (
                    <option key={o.id} value={o.id}>{o.nombre}</option>
                  ))}
                </select>
              </div>
              <div className="filter-group">
                <label>Estado</label>
                <select value={filtros.estado} onChange={(e) => handleFiltro("estado", e.target.value)}>
                  <option value="">Todos</option>
                  <option value="Pendiente">Pendiente</option>
                  <option value="En proceso">En proceso</option>
                  <option value="Finalizada">Finalizada</option>
                  <option value="Cancelada">Cancelada</option>
                </select>
              </div>
            </>
          )}
          {activeTab === "Empaques" && (
            <div className="filter-group">
              <label>Estado</label>
              <select value={filtros.estado} onChange={(e) => handleFiltro("estado", e.target.value)}>
                <option value="">Todos</option>
                <option value="Pendiente">Pendiente</option>
                <option value="Empacado">Empacado</option>
              </select>
            </div>
          )}
          <div className="filter-group">
            <label>Producto</label>
            <select value={filtros.producto} onChange={(e) => handleFiltro("producto", e.target.value)}>
              <option value="">Todos</option>
              {productos.map((p) => (
                <option key={p.id} value={p.id}>{p.nombre}</option>
              ))}
            </select>
          </div>
        </div>
      )}

      {loading ? (
        <FadeIn>
          <div className="kpi-grid">
            <KpiCardSkeleton />
            <KpiCardSkeleton />
            <KpiCardSkeleton />
          </div>
          <ChartSkeleton count={2} />
        </FadeIn>
      ) : !data ? (
        <div className="empty-state">
          <div className="empty-state-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg></div>
          <h4>Error al cargar datos</h4>
          <p>No se pudieron obtener los datos del reporte.</p>
        </div>
      ) : (
        <FadeIn><ReportContent activeTab={activeTab} data={data} /></FadeIn>
      )}
    </>
  );
}

function ReportContent({ activeTab, data }) {
  if (activeTab === "Dashboard") return <DashboardTab data={data} />;
  if (activeTab === "Produccion") return <ProduccionTab data={data} />;
  if (activeTab === "Empaques") return <EmpaquesTab data={data} />;
  if (activeTab === "Inventario") return <InventarioTab data={data} />;
  if (activeTab === "Operarios") return <OperariosTab data={data} />;
  return null;
}

function DashboardTab({ data }) {
  const kpis = [
    { value: data.total_productos, label: "Productos", color: "blue" },
    { value: data.total_operarios, label: "Operarios activos", color: "green" },
    { value: data.ordenes_pendientes + data.ordenes_proceso, label: "Ordenes activas", color: "yellow" },
    { value: data.ordenes_finalizadas, label: "Ordenes finalizadas", color: "green" },
    { value: data.empaques_pendientes, label: "Empaques pendientes", color: "orange" },
    { value: data.empaques_completados, label: "Empaques completados", color: "green" },
    { value: data.stock_total, label: "Stock total", color: "blue" },
    { value: data.productos_stock_bajo, label: "Stock bajo", color: "red" },
    { value: data.movimientos_dia, label: "Movimientos hoy", color: "blue" },
  ];

  const ordenesData = [
    { name: "Pendientes", value: data.ordenes_pendientes },
    { name: "En Proceso", value: data.ordenes_proceso },
    { name: "Finalizadas", value: data.ordenes_finalizadas },
  ].filter((d) => d.value > 0);

  const empaquesData = [
    { name: "Pendientes", value: data.empaques_pendientes },
    { name: "Completados", value: data.empaques_completados },
  ].filter((d) => d.value > 0);

  return (
    <>
      <div className="kpi-grid">
        {kpis.map((kpi) => (
          <KPICard key={kpi.label} {...kpi} />
        ))}
      </div>
      <div className="report-charts-grid">
        <div className="section-card">
          <div className="section-header"><h3>Ordenes por Estado</h3></div>
          <div className="section-body" style={{ padding: 24 }}>
            {ordenesData.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie data={ordenesData} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                    {ordenesData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : <div className="empty-state"><p>No hay datos</p></div>}
          </div>
        </div>
        <div className="section-card">
          <div className="section-header"><h3>Empaques por Estado</h3></div>
          <div className="section-body" style={{ padding: 24 }}>
            {empaquesData.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie data={empaquesData} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                    {empaquesData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : <div className="empty-state"><p>No hay datos</p></div>}
          </div>
        </div>
      </div>
    </>
  );
}

function ProduccionTab({ data }) {
  const ordenesEstadoData = useMemo(() => data?.por_estado ?? [], [data?.por_estado]);
  const porDia = data?.por_dia ?? [];
  const topProductos = data?.top_productos ?? [];

  return (
    <>
      <div className="kpi-grid">
        <KPICard value={data?.total_cantidad ?? 0} label="Cantidad Total Producida" color="blue" />
        <KPICard value={data?.total_ordenes ?? 0} label="Total Ordenes" color="green" />
        <KPICard value={data?.promedio_por_orden ?? 0} label="Promedio por Orden" color="yellow" />
      </div>
      <div className="report-charts-grid">
        <div className="section-card">
          <div className="section-header"><h3>Produccion por Dia</h3></div>
          <div className="section-body" style={{ padding: 24 }}>
            {porDia.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={porDia}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="fecha" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="cantidad" fill="#2563eb" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : <div className="empty-state"><p>No hay datos de produccion</p></div>}
          </div>
        </div>
        <div className="section-card">
          <div className="section-header"><h3>Ordenes por Estado</h3></div>
          <div className="section-body" style={{ padding: 24 }}>
            {ordenesEstadoData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={ordenesEstadoData} dataKey="cantidad" nameKey="estado" cx="50%" cy="50%" outerRadius={100} label={({ estado, cantidad }) => `${estado}: ${cantidad}`}>
                    {ordenesEstadoData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : <div className="empty-state"><p>No hay datos</p></div>}
          </div>
        </div>
        {topProductos.length > 0 && (
          <div className="section-card" style={{ gridColumn: "1 / -1" }}>
            <div className="section-header"><h3>Top Productos Producidos</h3></div>
            <div className="section-body" style={{ padding: 24 }}>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={topProductos} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis type="number" tick={{ fontSize: 12 }} />
                  <YAxis dataKey="producto" type="category" width={150} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="cantidad" fill="#22c55e" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

function EmpaquesTab({ data }) {
  return (
    <>
      <div className="kpi-grid">
        <KPICard value={data?.total ?? 0} label="Total Empaques" color="blue" />
        <KPICard value={data?.completados ?? 0} label="Completados" color="green" />
        <KPICard value={data?.pendientes ?? 0} label="Pendientes" color="yellow" />
      </div>
      <div className="report-charts-grid">
        <div className="section-card">
          <div className="section-header"><h3>Empaques por Dia</h3></div>
          <div className="section-body" style={{ padding: 24 }}>
            {(data?.por_dia ?? []).length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={data.por_dia}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="fecha" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Area type="monotone" dataKey="cantidad" stroke="#2563eb" fill="#dbeafe" />
                </AreaChart>
              </ResponsiveContainer>
            ) : <div className="empty-state"><p>No hay datos de empaques</p></div>}
          </div>
        </div>
        <div className="section-card">
          <div className="section-header"><h3>Por Tipo de Empaque</h3></div>
          <div className="section-body" style={{ padding: 24 }}>
            {(data?.por_tipo ?? []).length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={data?.por_tipo ?? []} dataKey="cantidad" nameKey="tipo" cx="50%" cy="50%" outerRadius={100} label={({ tipo, cantidad }) => `${tipo}: ${cantidad}`}>
                    {(data?.por_tipo ?? []).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : <div className="empty-state"><p>No hay datos</p></div>}
          </div>
        </div>
        <div className="section-card" style={{ gridColumn: "1 / -1" }}>
          <div className="section-header"><h3>Empaques por Estado</h3></div>
          <div className="section-body" style={{ padding: 24 }}>
            {(data?.por_estado ?? []).length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={data?.por_estado ?? []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="estado" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="cantidad" radius={[4, 4, 0, 0]}>
                    {(data?.por_estado ?? []).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : <div className="empty-state"><p>No hay datos</p></div>}
          </div>
        </div>
      </div>
    </>
  );
}

function InventarioTab({ data }) {
  return (
    <>
      <div className="kpi-grid">
        <KPICard value={data?.entradas ?? 0} label="Entradas Totales" color="green" />
        <KPICard value={data?.salidas ?? 0} label="Salidas Totales" color="red" />
        <KPICard value={data?.ajustes ?? 0} label="Ajustes Totales" color="yellow" />
        <KPICard value={data?.stock_actual ?? 0} label="Stock Actual" color="blue" />
      </div>
      <div className="report-charts-grid">
        <div className="section-card">
          <div className="section-header"><h3>Movimientos por Tipo</h3></div>
          <div className="section-body" style={{ padding: 24 }}>
            {(data?.por_tipo_movimiento ?? []).length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={data?.por_tipo_movimiento ?? []} dataKey="cantidad" nameKey="tipo" cx="50%" cy="50%" outerRadius={100} label={({ tipo, cantidad }) => `${tipo}: ${cantidad}`}>
                    {(data?.por_tipo_movimiento ?? []).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : <div className="empty-state"><p>No hay movimientos</p></div>}
          </div>
        </div>
        <div className="section-card">
          <div className="section-header"><h3>Movimientos por Dia</h3></div>
          <div className="section-body" style={{ padding: 24 }}>
            {(data?.movimientos_por_dia ?? []).length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={data?.movimientos_por_dia ?? []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="fecha" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="entradas" stroke="#22c55e" strokeWidth={2} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="salidas" stroke="#ef4444" strokeWidth={2} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="ajustes" stroke="#eab308" strokeWidth={2} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : <div className="empty-state"><p>No hay datos</p></div>}
          </div>
        </div>
        <div className="section-card">
          <div className="section-header"><h3>Productos con Menor Stock</h3></div>
          <div className="section-body" style={{ padding: 0 }}>
            <table className="mini-table">
              <thead><tr><th>Producto</th><th>Codigo</th><th>Stock</th></tr></thead>
              <tbody>
                {(data?.menor_stock ?? []).map((p) => (
                  <tr key={p.id}>
                    <td><strong>{p.nombre}</strong></td>
                    <td>{p.codigo}</td>
                    <td><span className={`badge ${p.stock < 50 ? "badge-red" : "badge-yellow"}`}>{p.stock}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="section-card">
          <div className="section-header"><h3>Productos con Mayor Stock</h3></div>
          <div className="section-body" style={{ padding: 0 }}>
            <table className="mini-table">
              <thead><tr><th>Producto</th><th>Codigo</th><th>Stock</th></tr></thead>
              <tbody>
                {(data?.mayor_stock ?? []).map((p) => (
                  <tr key={p.id}>
                    <td><strong>{p.nombre}</strong></td>
                    <td>{p.codigo}</td>
                    <td><span className="badge badge-green">{p.stock}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}

function OperariosTab({ data }) {
  const operariosList = data?.operarios ?? [];
  const chartData = useMemo(
    () => operariosList.map((o) => ({ nombre: o.nombre, producida: o.cantidad_producida, ordenes: o.ordenes_realizadas })),
    [operariosList]
  );

  return (
    <>
      <div className="kpi-grid">
        <KPICard value={operariosList.length} label="Operarios Activos" color="blue" />
        <KPICard value={operariosList.reduce((a, o) => a + o.ordenes_realizadas, 0)} label="Total Ordenes" color="green" />
        <KPICard value={operariosList.reduce((a, o) => a + o.cantidad_producida, 0)} label="Total Producido" color="yellow" />
      </div>
      <div className="report-charts-grid">
        <div className="section-card" style={{ gridColumn: "1 / -1" }}>
          <div className="section-header"><h3>Cantidad Producida por Operario</h3></div>
          <div className="section-body" style={{ padding: 24 }}>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="nombre" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="producida" name="Cantidad Producida" fill="#2563eb" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="ordenes" name="Ordenes" fill="#22c55e" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : <div className="empty-state"><p>No hay datos</p></div>}
          </div>
        </div>
        <div className="section-card" style={{ gridColumn: "1 / -1" }}>
          <div className="section-header"><h3>Detalle por Operario</h3></div>
          <div className="section-body" style={{ padding: 0 }}>
            <table className="mini-table">
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Codigo</th>
                  <th>Area</th>
                  <th>Ordenes</th>
                  <th>Empaques</th>
                  <th>Producida</th>
                  <th>Tasa</th>
                </tr>
              </thead>
              <tbody>
                {operariosList.map((o) => (
                  <tr key={o.id}>
                    <td><strong>{o.nombre}</strong></td>
                    <td>{o.codigo}</td>
                    <td>{o.area}</td>
                    <td>{o.ordenes_realizadas}</td>
                    <td>{o.empaques_realizados}</td>
                    <td>{o.cantidad_producida}</td>
                    <td><span className={`badge ${o.tasa_completado >= 80 ? "badge-green" : o.tasa_completado >= 50 ? "badge-yellow" : "badge-red"}`}>{o.tasa_completado}%</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
