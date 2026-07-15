import { useState, useMemo } from "react";
import { TableSkeleton } from "../common/Skeleton";

const PAGE_SIZE = 10;

const TIPO_BADGE = {
  entrada: "badge-green",
  salida: "badge-red",
  ajuste: "badge-yellow",
};

export default function MovimientosTable({ movimientos, loading }) {
  const [search, setSearch] = useState("");
  const [filterTipo, setFilterTipo] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    let result = movimientos.filter((m) => {
      const matchSearch =
        (m.producto_nombre || "").toLowerCase().includes(q) ||
        (m.producto_codigo || "").toLowerCase().includes(q) ||
        (m.notas || "").toLowerCase().includes(q) ||
        m.tipo.toLowerCase().includes(q);
      const matchTipo = !filterTipo || m.tipo === filterTipo;
      return matchSearch && matchTipo;
    });
    return result;
  }, [movimientos, search, filterTipo]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const formatDate = (iso) => {
    if (!iso) return "\u2014";
    const d = new Date(iso);
    return d.toLocaleDateString("es-PE", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
  };

  if (loading) {
    return <TableSkeleton columns={7} />;
  }

  return (
    <>
      <div className="table-toolbar">
        <div className="search-wrapper">
          <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
          <input
            type="text"
            className="search-input"
            placeholder="Buscar por producto, tipo o notas..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
          {search && (
            <button className="search-clear" onClick={() => { setSearch(""); setPage(1); }}>&times;</button>
          )}
        </div>
        <select
          value={filterTipo}
          onChange={(e) => { setFilterTipo(e.target.value); setPage(1); }}
          style={{
            padding: "9px 14px",
            border: "1px solid var(--gray-300)",
            borderRadius: "var(--radius)",
            fontSize: "0.875rem",
            background: "#fff",
            minWidth: "140px",
          }}
        >
          <option value="">Todos los tipos</option>
          <option value="entrada">Entrada</option>
          <option value="salida">Salida</option>
          <option value="ajuste">Ajuste</option>
        </select>
      </div>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Producto</th>
              <th>Tipo</th>
              <th>Cantidad</th>
              <th>Stock Ant.</th>
              <th>Stock Nuevo</th>
              <th>Notas</th>
            </tr>
          </thead>
          <tbody>
            {paginated.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ textAlign: "center", padding: "40px 20px", color: "var(--gray-400)" }}>
                  {search || filterTipo ? "No se encontraron movimientos con esos filtros." : "No hay movimientos de inventario registrados."}
                </td>
              </tr>
            ) : (
              paginated.map((m) => (
                <tr key={m.id}>
                  <td style={{ fontSize: "0.8125rem", color: "var(--gray-500)" }}>{formatDate(m.created_at)}</td>
                  <td><strong>{m.producto_nombre || "\u2014"}</strong></td>
                  <td>
                    <span className={`badge ${TIPO_BADGE[m.tipo] || "badge-gray"}`}>
                      {m.tipo}
                    </span>
                  </td>
                  <td style={{ fontWeight: 600 }}>{m.cantidad}</td>
                  <td>{m.stock_anterior}</td>
                  <td>{m.stock_nuevo}</td>
                  <td style={{ fontSize: "0.8125rem", color: "var(--gray-500)", maxWidth: "200px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {m.notas || "\u2014"}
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
