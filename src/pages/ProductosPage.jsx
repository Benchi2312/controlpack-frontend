import { useState, useEffect, useCallback } from "react";
import api from "../services/api";
import ProductoTable from "../components/productos/ProductoTable";
import ProductoForm from "../components/productos/ProductoForm";
import ProductoModal from "../components/productos/ProductoModal";
import ConfirmDialog from "../components/productos/ConfirmDialog";

export default function ProductosPage() {
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [error, setError] = useState(null);

  const fetchProductos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get("/productos");
      setProductos(res.data);
    } catch {
      setError("No se pudieron cargar los datos. Intenta de nuevo.");
      showToast("Error al cargar productos.", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProductos();
  }, [fetchProductos]);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleCreate = () => {
    setEditing(null);
    setShowForm(true);
  };

  const handleEdit = (producto) => {
    setEditing(producto);
    setShowForm(true);
  };

  const handleFormSubmit = async (data) => {
    setFormLoading(true);
    try {
      if (editing) {
        await api.put(`/productos/${editing.id}`, data);
        showToast("Producto actualizado correctamente.");
      } else {
        await api.post("/productos", data);
        showToast("Producto creado correctamente.");
      }
      setShowForm(false);
      setEditing(null);
      fetchProductos();
    } catch (err) {
      const msg = err.response?.data?.error || "Error al guardar el producto.";
      showToast(msg, "error");
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setFormLoading(true);
    try {
      await api.delete(`/productos/${deleting.id}`);
      showToast("Producto eliminado correctamente.");
      setDeleting(null);
      fetchProductos();
    } catch (err) {
      const msg = err.response?.data?.error || "Error al eliminar el producto.";
      showToast(msg, "error");
    } finally {
      setFormLoading(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <div className="page-header-left">
          <h2>Productos</h2>
          <p>Gestion del catalogo de productos</p>
        </div>
        <button className="btn btn-primary" onClick={handleCreate}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Nuevo Producto
        </button>
      </div>

      {error && (
        <div style={{ padding: "16px", marginBottom: "16px", borderRadius: "8px", background: "var(--red-50)", border: "1px solid var(--red-200)", color: "var(--red-600)" }}>
          {error}
        </div>
      )}

      <ProductoTable
        productos={productos}
        onEdit={handleEdit}
        onDelete={setDeleting}
        loading={loading}
      />

      {showForm && (
        <ProductoModal
          title={editing ? "Editar Producto" : "Nuevo Producto"}
          onClose={() => { setShowForm(false); setEditing(null); }}
        >
          <ProductoForm
            producto={editing}
            onSubmit={handleFormSubmit}
            onCancel={() => { setShowForm(false); setEditing(null); }}
            loading={formLoading}
          />
        </ProductoModal>
      )}

      {deleting && (
        <ProductoModal
          title="Confirmar Eliminacion"
          onClose={() => setDeleting(null)}
        >
          <ConfirmDialog
            message={`Eliminar el producto "${deleting.nombre}"?`}
            submessage="Esta accion no se puede deshacer."
            onConfirm={handleDelete}
            onCancel={() => setDeleting(null)}
            loading={formLoading}
          />
        </ProductoModal>
      )}

      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.message}
        </div>
      )}
    </>
  );
}
