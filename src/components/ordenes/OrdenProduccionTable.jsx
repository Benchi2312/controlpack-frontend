import { useState, useMemo } from "react";
import { TableSkeleton } from "../common/Skeleton";
import { useAuth } from "../../contexts/AuthContext";

const PAGE_SIZE = 10;

const ESTADO_BADGE = {
  Pendiente: "badge-yellow",
  "En proceso": "badge-blue",
  Finalizada: "badge-green",
  Cancelada: "badge-red",
};

export default function OrdenProduccionTable({
  ordenes,
  productos,
  operarios,
  onEdit,
  onDelete,
  loading,
  filtroEstado,
  onFiltroEstadoChange,
}) {
  const { isAdmin } = useAuth();
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState("created_at");
  const [sortDir, setSortDir] = useState("desc");
  const [page, setPage] = useState(1);

  const prodMap = useMemo(() => {
    const m = {};
    productos.forEach((p) => { m[p.id] = p.nombre; });
    return m;
  }, [productos]);

  const oprMap = useMemo(() => {
    const m = {};
    operarios.forEach((o) => { m[o.id] = o.nombre; });
    return m;
  }, [operarios]);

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
    let result = ordenes.filter((o) => {
      const prodName = (prodMap[o.producto_id] || "").toLowerCase();
      const oprName = (oprMap[o.operario_id] || "").toLowerCase();
      return (
        o.codigo.toLowerCase().includes(q) ||
        prodName.includes(q) ||
        oprName.includes(q) ||
        o.estado.toLowerCase().includes(q) ||
        (o.observaciones || "").toLowerCase().includes(q)
      );
    });

    result.sort((a, b) => {
      let av, bv;
      if (sortKey === "producto_nombre") {
        av = prodMap[a.producto_id] || "";
        bv = prodMap[b.producto_id] || "";
      } else if (sortKey === "operario_nombre") {
        av = oprMap[a.operario_id] || "";
        bv = oprMap[b.operario_id] || "";
      } else {
        av = a[sortKey] ?? "";
        bv = b[sortKey] ?? "";
      }
      const cmp = String(av).localeCompare(String(bv), "es", { sensitivity: "base" });
      return sortDir === "asc" ? cmp : -cmp;
    });

    return result;
  }, [ordenes, search, sortKey, sortDir, prodMap, oprMap]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const formatDate = (iso) => {
    if (!iso) return "\u2014";
    const d = new Date(iso);
    return d.toLocaleDateString("es-PE", { day: "2-digit", month: "short", year: "numeric" });
  };

  if (loading) {
    return <TableSkeleton columns={isAdmin ? 7 : 6} />;
  }

  const columns = [
    { key: "codigo", label: "Codigo" },
    { key: "producto_nombre", label: "Producto" },
    ...(isAdmin ? [{ key: "operario_nombre", label: "Operario" }] : []),
    { key: "cantidad", label: "Cantidad" },
    { key: "estado", label: "Estado" },
    { key: "created_at", label: "Fecha" },
  ];
  const colCount = columns.length + 1;

  return (
    <>
      <div className="table-toolbar">
        <div className="search-wrapper">
          <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
          <input
            type="text"
            className="search-input"
            placeholder="Buscar por codigo, producto, estado..."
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
          <option value="Finalizada">Finalizada</option>
          <option value="Cancelada">Cancelada</option>
        </select>
        {search && (
          <button className="btn btn-cancel btn-sm" onClick={() => { setSearch(""); setPage(1); }}>
            Limpiar
          </button>
        )}
      </div>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              {columns.map((col) => (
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
                <td colSpan={colCount} style={{ textAlign: "center", padding: "40px 20px", color: "var(--gray-400)" }}>
                  {search || filtroEstado ? "No se encontraron ordenes con esos filtros." : "No hay ordenes de produccion registradas."}
                </td>
              </tr>
            ) : (
              paginated.map((o) => (
                <tr key={o.id}>
                  <td><strong>{o.codigo}</strong></td>
                  <td>{prodMap[o.producto_id] || "\u2014"}</td>
                  {isAdmin && <td>{oprMap[o.operario_id] || "\u2014"}</td>}
                  <td>{o.cantidad}</td>
                  <td>
                    <span className={`badge ${ESTADO_BADGE[o.estado] || "badge-gray"}`}>
                      {o.estado}
                    </span>
                  </td>
                  <td style={{ fontSize: "0.8125rem", color: "var(--gray-500)" }}>{formatDate(o.created_at)}</td>
                  <td>
                    <div className="table-actions">
                      <button className="btn btn-edit" onClick={() => onEdit(o)}>
                        Editar
                      </button>
                      <button className="btn btn-delete" onClick={() => onDelete(o)}>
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
