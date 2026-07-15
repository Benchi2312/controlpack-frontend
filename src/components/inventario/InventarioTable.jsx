import { useState, useMemo } from "react";
import { TableSkeleton } from "../common/Skeleton";

const PAGE_SIZE = 10;

export default function InventarioTable({ productos, onAjustar, loading }) {
  const [search, setSearch] = useState("");
  const [filterStockBajo, setFilterStockBajo] = useState(false);
  const [sortKey, setSortKey] = useState("nombre");
  const [sortDir, setSortDir] = useState("asc");
  const [page, setPage] = useState(1);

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
    let result = productos.filter((p) => {
      const matchesSearch =
        p.codigo.toLowerCase().includes(q) ||
        (p.nombre || "").toLowerCase().includes(q) ||
        (p.categoria || "").toLowerCase().includes(q);
      const matchesBajo = !filterStockBajo || p.stock < 100;
      return matchesSearch && matchesBajo;
    });

    result.sort((a, b) => {
      let av = a[sortKey] ?? "";
      let bv = b[sortKey] ?? "";
      if (sortKey === "precio") {
        return sortDir === "asc" ? Number(av) - Number(bv) : Number(bv) - Number(av);
      }
      const cmp = String(av).localeCompare(String(bv), "es", { sensitivity: "base" });
      return sortDir === "asc" ? cmp : -cmp;
    });

    return result;
  }, [productos, search, filterStockBajo, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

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
            placeholder="Buscar por codigo, nombre o categoria..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
          {search && (
            <button className="search-clear" onClick={() => { setSearch(""); setPage(1); }}>&times;</button>
          )}
        </div>
        <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.875rem", cursor: "pointer" }}>
          <input
            type="checkbox"
            checked={filterStockBajo}
            onChange={(e) => { setFilterStockBajo(e.target.checked); setPage(1); }}
          />
          Stock bajo (&lt;100)
        </label>
        {(search || filterStockBajo) && (
          <button className="btn btn-cancel btn-sm" onClick={() => { setSearch(""); setFilterStockBajo(false); setPage(1); }}>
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
                { key: "nombre", label: "Producto" },
                { key: "categoria", label: "Categoria" },
                { key: "stock", label: "Stock" },
                { key: "precio", label: "Precio" },
                { key: "activo", label: "Estado" },
              ].map((col) => (
                <th
                  key={col.key}
                  onClick={() => handleSort(col.key)}
                  style={{ cursor: "pointer", userSelect: "none" }}
                >
                  {col.label} <span style={{ opacity: 0.5, fontSize: "0.75rem" }}>{sortIcon(col.key)}</span>
                </th>
              ))}
              <th>Accion</th>
            </tr>
          </thead>
          <tbody>
            {paginated.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ textAlign: "center", padding: "40px 20px", color: "var(--gray-400)" }}>
                  {search || filterStockBajo ? "No se encontraron productos con esos filtros." : "No hay productos registrados."}
                </td>
              </tr>
            ) : (
              paginated.map((p) => (
                <tr key={p.id}>
                  <td><strong>{p.codigo}</strong></td>
                  <td>{p.nombre}</td>
                  <td>{p.categoria || "\u2014"}</td>
                  <td>
                    <span style={{ fontWeight: 600, color: p.stock < 100 ? "var(--red-500)" : "var(--gray-800)" }}>
                      {p.stock}
                    </span>
                  </td>
                  <td>S/ {Number(p.precio).toFixed(2)}</td>
                  <td>
                    <span className={`badge ${p.activo ? "badge-green" : "badge-gray"}`}>
                      {p.activo ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td>
                    <button className="btn btn-blue btn-sm" onClick={() => onAjustar(p)}>
                      Ajustar Stock
                    </button>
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
