import { useState, useMemo } from "react";
import { TableSkeleton } from "../common/Skeleton";

const COLUMNS = [
  { key: "codigo", label: "Codigo" },
  { key: "nombre", label: "Nombre" },
  { key: "area", label: "Area" },
  { key: "turno", label: "Turno" },
];

export default function OperarioTable({ operarios, onEdit, onDelete, loading }) {
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState("codigo");
  const [sortDir, setSortDir] = useState("asc");

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  const sortIcon = (key) => {
    if (sortKey !== key) return "↕";
    return sortDir === "asc" ? "↑" : "↓";
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    let result = operarios.filter(
      (o) =>
        o.codigo.toLowerCase().includes(q) ||
        o.nombre.toLowerCase().includes(q) ||
        o.area.toLowerCase().includes(q) ||
        o.turno.toLowerCase().includes(q)
    );
    result.sort((a, b) => {
      const av = a[sortKey] ?? "";
      const bv = b[sortKey] ?? "";
      const cmp = String(av).localeCompare(String(bv), "es", { sensitivity: "base" });
      return sortDir === "asc" ? cmp : -cmp;
    });
    return result;
  }, [operarios, search, sortKey, sortDir]);

  if (loading) {
    return <TableSkeleton columns={6} />;
  }

  return (
    <>
      <div className="table-toolbar">
        <div className="search-wrapper">
          <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
          <input
            type="text"
            className="search-input"
            placeholder="Buscar por codigo, nombre, area o turno..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button className="search-clear" onClick={() => setSearch("")}>&times;</button>
          )}
        </div>
        {search && (
          <button className="btn btn-cancel btn-sm" onClick={() => setSearch("")}>
            Limpiar
          </button>
        )}
      </div>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              {COLUMNS.map((col) => (
                <th
                  key={col.key}
                  onClick={() => handleSort(col.key)}
                  style={{ cursor: "pointer", userSelect: "none" }}
                >
                  {col.label} <span style={{ opacity: 0.5, fontSize: "0.75rem" }}>{sortIcon(col.key)}</span>
                </th>
              ))}
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: "center", padding: "24px", color: "var(--gray-400)" }}>
                  {search ? "No se encontraron operarios con esa busqueda." : "No hay operarios registrados."}
                </td>
              </tr>
            ) : (
              filtered.map((o) => (
                <tr key={o.id} style={!o.activo ? { opacity: 0.55 } : undefined}>
                  <td><strong>{o.codigo}</strong></td>
                  <td>{o.nombre}</td>
                  <td>{o.area}</td>
                  <td>{o.turno}</td>
                  <td>
                    <span className={`badge ${o.activo ? "badge-green" : "badge-gray"}`}>
                      {o.activo ? "Activo" : "Inactivo"}
                    </span>
                  </td>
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
    </>
  );
}
