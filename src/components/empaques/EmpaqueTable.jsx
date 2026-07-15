import { useState, useMemo } from "react";
import { TableSkeleton } from "../common/Skeleton";

const PAGE_SIZE = 10;

const ESTADO_BADGE = {
  Pendiente: "badge-yellow",
  "En proceso": "badge-blue",
  Empacado: "badge-green",
};

export default function EmpaqueTable({
  empaques,
  ordenes,
  productos,
  onEdit,
  onDelete,
  loading,
  filtroEstado,
  onFiltroEstadoChange,
  filtroFecha,
  onFiltroFechaChange,
}) {
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState("created_at");
  const [sortDir, setSortDir] = useState("desc");
  const [page, setPage] = useState(1);

  const ordenMap = useMemo(() => {
    const m = {};
    ordenes.forEach((o) => { m[o.id] = o.codigo; });
    return m;
  }, [ordenes]);

  const prodMap = useMemo(() => {
    const m = {};
    productos.forEach((p) => { m[p.id] = p.nombre; });
    return m;
  }, [productos]);

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  const sortIcon = (key) => {
    if (sortKey !== key) return "\u2195";
    return sortDir === "asc" ? "\u2191" : "\u2193";
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    let result = empaques.filter((e) => {
      const ordenCodigo = (ordenMap[e.orden_id] || "").toLowerCase();
      const prodNombre = (prodMap[e.producto_id] || "").toLowerCase();
      return (
        e.codigo.toLowerCase().includes(q) ||
        ordenCodigo.includes(q) ||
        prodNombre.includes(q) ||
        e.tipo_empaque.toLowerCase().includes(q) ||
        e.estado.toLowerCase().includes(q)
      );
    });

    result.sort((a, b) => {
      let av, bv;
      if (sortKey === "orden_codigo") {
        av = ordenMap[a.orden_id] || "";
        bv = ordenMap[b.orden_id] || "";
      } else if (sortKey === "producto_nombre") {
        av = prodMap[a.producto_id] || "";
        bv = prodMap[b.producto_id] || "";
      } else {
        av = a[sortKey] ?? "";
        bv = b[sortKey] ?? "";
      }
      const cmp = String(av).localeCompare(String(bv), "es", { sensitivity: "base" });
      return sortDir === "asc" ? cmp : -cmp;
    });

    return result;
  }, [empaques, search, sortKey, sortDir, ordenMap, prodMap]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const formatDate = (iso) => {
    if (!iso) return "\u2014";
    const d = new Date(iso);
    return d.toLocaleDateString("es-PE", { day: "2-digit", month: "short", year: "numeric" });
  };

  if (loading) {
    return <TableSkeleton columns={8} />;
  }

  return (
    <>
      <div className="table-toolbar">
        <div className="search-wrapper">
          <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
          <input
            type="text"
            className="search-input"
            placeholder="Buscar por codigo, orden, producto, tipo..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
          {search && (
            <button className="search-clear" onClick={() => { setSearch(""); setPage(1); }}>&times;</button>
          )}
        </div>
        <select
          value={filtroEstado}
          onChange={(e) => { onFiltroEstadoChange(e.target.value); setPage(1); }}
          style={{
            padding: "9px 14px",
            border: "1px solid var(--gray-300)",
            borderRadius: "var(--radius)",
            fontSize: "0.875rem",
            background: "#fff",
            minWidth: "160px",
          }}
        >
          <option value="">Todos los estados</option>
          <option value="Pendiente">Pendiente</option>
          <option value="En proceso">En proceso</option>
          <option value="Empacado">Empacado</option>
        </select>
        <input
          type="date"
          value={filtroFecha}
          onChange={(e) => { onFiltroFechaChange(e.target.value); setPage(1); }}
          style={{
            padding: "9px 14px",
            border: "1px solid var(--gray-300)",
            borderRadius: "var(--radius)",
            fontSize: "0.875rem",
            background: "#fff",
          }}
        />
        {(search || filtroEstado || filtroFecha) && (
          <button className="btn btn-cancel btn-sm" onClick={() => { setSearch(""); onFiltroEstadoChange(""); onFiltroFechaChange(""); setPage(1); }}>
            Limpiar
          </button>
        )}
      </div>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              {[
                { key: "codigo", label: "Codigo" },
                { key: "orden_codigo", label: "Orden" },
                { key: "producto_nombre", label: "Producto" },
                { key: "cantidad", label: "Cantidad" },
                { key: "tipo_empaque", label: "Tipo" },
                { key: "estado", label: "Estado" },
                { key: "created_at", label: "Fecha" },
              ].map((col) => (
                <th
                  key={col.key}
                  onClick={() => handleSort(col.key)}
                  style={{ cursor: "pointer", userSelect: "none" }}
                >
                  {col.label} <span style={{ opacity: 0.5, fontSize: "0.75rem" }}>{sortIcon(col.key)}</span>
                </th>
              ))}
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {paginated.length === 0 ? (
              <tr>
                <td colSpan="8" style={{ textAlign: "center", padding: "40px 20px", color: "var(--gray-400)" }}>
                  {search || filtroEstado || filtroFecha ? "No se encontraron empaques con esos filtros." : "No hay empaques registrados."}
                </td>
              </tr>
            ) : (
              paginated.map((e) => (
                <tr key={e.id}>
                  <td><strong>{e.codigo}</strong></td>
                  <td>{ordenMap[e.orden_id] || "\u2014"}</td>
                  <td>{prodMap[e.producto_id] || "\u2014"}</td>
                  <td>{e.cantidad}</td>
                  <td>{e.tipo_empaque}</td>
                  <td>
                    <span className={`badge ${ESTADO_BADGE[e.estado] || "badge-gray"}`}>
                      {e.estado}
                    </span>
                  </td>
                  <td style={{ fontSize: "0.8125rem", color: "var(--gray-500)" }}>{formatDate(e.created_at)}</td>
                  <td>
                    <div className="table-actions">
                      <button className="btn btn-edit" onClick={() => onEdit(e)}>
                        Editar
                      </button>
                      <button className="btn btn-delete" onClick={() => onDelete(e)}>
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {filtered.length > PAGE_SIZE && (
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "16px", fontSize: "0.8125rem", color: "var(--gray-500)" }}>
          <span>Mostrando {Math.min((safePage - 1) * PAGE_SIZE + 1, filtered.length)}-{Math.min(safePage * PAGE_SIZE, filtered.length)} de {filtered.length}</span>
          <div style={{ display: "flex", gap: "6px" }}>
            <button className="btn btn-cancel btn-sm" disabled={safePage <= 1} onClick={() => setPage((p) => p - 1)}>
              Anterior
            </button>
            <span style={{ padding: "6px 12px", fontWeight: 600 }}>{safePage} / {totalPages}</span>
            <button className="btn btn-cancel btn-sm" disabled={safePage >= totalPages} onClick={() => setPage((p) => p + 1)}>
              Siguiente
            </button>
          </div>
        </div>
      )}
    </>
  );
}
