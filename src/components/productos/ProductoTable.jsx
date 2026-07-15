import { TableSkeleton } from "../common/Skeleton";

export default function ProductoTable({ productos, onEdit, onDelete, loading }) {
  if (loading) {
    return <TableSkeleton columns={7} />;
  }

  if (productos.length === 0) {
    return (
      <div className="table-container">
        <div className="table-empty">No se encontraron productos.</div>
      </div>
    );
  }

  return (
    <div className="table-container">
      <table className="table">
        <thead>
          <tr>
            <th>Codigo</th>
            <th>Nombre</th>
            <th>Categoria</th>
            <th>Stock</th>
            <th>Precio</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {productos.map((p) => (
            <tr key={p.id}>
              <td><strong>{p.codigo}</strong></td>
              <td>{p.nombre}</td>
              <td>{p.categoria || "—"}</td>
              <td>{p.stock}</td>
              <td>S/ {Number(p.precio).toFixed(2)}</td>
              <td>
                <span className={`badge ${p.activo ? "badge-active" : "badge-inactive"}`}>
                  {p.activo ? "Activo" : "Inactivo"}
                </span>
              </td>
              <td>
                <div className="table-actions">
                  <button className="btn btn-edit" onClick={() => onEdit(p)}>
                    Editar
                  </button>
                  <button className="btn btn-delete" onClick={() => onDelete(p)}>
                    Eliminar
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
