import { useState, useEffect, useCallback } from "react";
import api from "../services/api";
import OrdenProduccionTable from "../components/ordenes/OrdenProduccionTable";
import OrdenProduccionForm from "../components/ordenes/OrdenProduccionForm";
import OrdenProduccionModal from "../components/ordenes/OrdenProduccionModal";
import ConfirmDialog from "../components/ordenes/ConfirmDialog";
import { useAuth } from "../contexts/AuthContext";

export default function OrdenesProduccionPage() {
  const { isAdmin } = useAuth();
  const [ordenes, setOrdenes] = useState([]);
  const [productos, setProductos] = useState([]);
  const [operarios, setOperarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [filtroEstado, setFiltroEstado] = useState("");

  const [error, setError] = useState(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (filtroEstado) params.estado = filtroEstado;
      const [resOrdenes, resProd, resOpr] = await Promise.all([
        api.get("/ordenes", { params }),
        api.get("/productos"),
        api.get("/operarios"),
      ]);
      setOrdenes(resOrdenes.data);
      setProductos(resProd.data);
      setOperarios(resOpr.data);
    } catch {
      setError("No se pudieron cargar los datos. Intenta de nuevo.");
      showToast("Error al cargar datos.", "error");
    } finally {
      setLoading(false);
    }
  }, [filtroEstado]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleCreate = () => {
    setEditing(null);
    setShowForm(true);
  };

  const handleEdit = (orden) => {
    setEditing(orden);
    setShowForm(true);
  };

  const handleFormSubmit = async (data) => {
    setFormLoading(true);
    try {
      if (editing) {
        await api.put(`/ordenes/${editing.id}`, data);
        showToast("Orden actualizada correctamente.");
      } else {
        await api.post("/ordenes", data);
        showToast("Orden creada correctamente.");
      }
      setShowForm(false);
      setEditing(null);
      fetchAll();
    } catch (err) {
      const msg = err.response?.data?.error || "Error al guardar la orden.";
      showToast(msg, "error");
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setFormLoading(true);
    try {
      await api.delete(`/ordenes/${deleting.id}`);
      showToast("Orden eliminada correctamente.");
      setDeleting(null);
      fetchAll();
    } catch (err) {
      const msg = err.response?.data?.error || "Error al eliminar la orden.";
      showToast(msg, "error");
    } finally {
      setFormLoading(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <div className="page-header-left">
          <h2>{isAdmin ? "Ordenes de Produccion" : "Mis Ordenes de Produccion"}</h2>
          <p>{isAdmin ? "Gestion de ordenes de fabricacion" : "Ordenes de fabricacion asignadas"}</p>
        </div>
        {isAdmin && (
          <button className="btn btn-primary" onClick={handleCreate}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Nueva Orden
          </button>
        )}
      </div>

      {error && (
        <div style={{ padding: "16px", marginBottom: "16px", borderRadius: "8px", background: "var(--red-50)", border: "1px solid var(--red-200)", color: "var(--red-600)" }}>
          {error}
        </div>
      )}

      <OrdenProduccionTable
        ordenes={ordenes}
        productos={productos}
        operarios={operarios}
        onEdit={handleEdit}
        onDelete={setDeleting}
        loading={loading}
        filtroEstado={filtroEstado}
        onFiltroEstadoChange={setFiltroEstado}
      />

      {showForm && (
        <OrdenProduccionModal
          title={editing ? "Editar Orden" : "Nueva Orden"}
          onClose={() => { setShowForm(false); setEditing(null); }}
        >
          <OrdenProduccionForm
            orden={editing}
            onSubmit={handleFormSubmit}
            onCancel={() => { setShowForm(false); setEditing(null); }}
            loading={formLoading}
          />
        </OrdenProduccionModal>
      )}

      {deleting && (
        <OrdenProduccionModal
          title="Confirmar Eliminacion"
          onClose={() => setDeleting(null)}
        >
          <ConfirmDialog
            title="Eliminar orden"
            message={`Desea eliminar la orden "${deleting.codigo}"?`}
            submessage="Esta accion no se puede deshacer."
            onConfirm={handleDelete}
            onCancel={() => setDeleting(null)}
            loading={formLoading}
          />
        </OrdenProduccionModal>
      )}

      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.message}
        </div>
      )}
    </>
  );
}
