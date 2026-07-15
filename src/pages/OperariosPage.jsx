import { useState, useEffect, useCallback } from "react";
import api from "../services/api";
import OperarioTable from "../components/operarios/OperarioTable";
import OperarioForm from "../components/operarios/OperarioForm";
import OperarioModal from "../components/operarios/OperarioModal";
import ConfirmModal from "../components/common/ConfirmModal";

export default function OperariosPage() {
  const [operarios, setOperarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [error, setError] = useState(null);

  const fetchOperarios = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get("/operarios");
      setOperarios(res.data);
    } catch {
      setError("No se pudieron cargar los datos. Intenta de nuevo.");
      showToast("Error al cargar operarios.", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOperarios();
  }, [fetchOperarios]);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleCreate = () => {
    setEditing(null);
    setShowForm(true);
  };

  const handleEdit = (operario) => {
    setEditing(operario);
    setShowForm(true);
  };

  const handleFormSubmit = async (data) => {
    setFormLoading(true);
    try {
      if (editing) {
        await api.put(`/operarios/${editing.id}`, data);
        showToast("Operario actualizado correctamente.");
      } else {
        await api.post("/operarios", data);
        showToast("Operario creado correctamente.");
      }
      setShowForm(false);
      setEditing(null);
      fetchOperarios();
    } catch (err) {
      const msg = err.response?.data?.error || "Error al guardar el operario.";
      showToast(msg, "error");
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setFormLoading(true);
    try {
      const res = await api.delete(`/operarios/${deleting.id}`);
      showToast(res.data.mensaje);
      setDeleting(null);
      fetchOperarios();
    } catch (err) {
      const msg = err.response?.data?.error || "Error al eliminar el operario.";
      showToast(msg, "error");
    } finally {
      setFormLoading(false);
    }
  };

  const isDeactivating = deleting?.tiene_ordenes;
  const confirmTitle = isDeactivating ? "Desactivar Operario" : "Eliminar Operario";
  const confirmLabel = isDeactivating ? "Desactivar" : "Eliminar";
  const confirmMessage = isDeactivating
    ? `Desactivar el operario "${deleting?.nombre}"?`
    : `Eliminar el operario "${deleting?.nombre}"?`;
  const confirmSubmessage = isDeactivating
    ? "Tiene ordenes de produccion asociadas. Se desactivara el operario y su usuario vinculado (no podran iniciar sesion), pero no se eliminaran los registros."
    : "Si tiene un usuario vinculado, tambien sera eliminado. Esta accion no se puede deshacer.";

  return (
    <>
      <div className="page-header">
        <div className="page-header-left">
          <h2>Operarios</h2>
          <p>Gestion del personal de planta</p>
        </div>
        <button className="btn btn-primary" onClick={handleCreate}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Nuevo Operario
        </button>
      </div>

      {error && (
        <div style={{ padding: "16px", marginBottom: "16px", borderRadius: "8px", background: "var(--red-50)", border: "1px solid var(--red-200)", color: "var(--red-600)" }}>
          {error}
        </div>
      )}

      <OperarioTable
        operarios={operarios}
        onEdit={handleEdit}
        onDelete={setDeleting}
        loading={loading}
      />

      {showForm && (
        <OperarioModal
          title={editing ? "Editar Operario" : "Nuevo Operario"}
          onClose={() => { setShowForm(false); setEditing(null); }}
        >
          <OperarioForm
            operario={editing}
            onSubmit={handleFormSubmit}
            onCancel={() => { setShowForm(false); setEditing(null); }}
            loading={formLoading}
          />
        </OperarioModal>
      )}

      {deleting && (
        <OperarioModal
          title={confirmTitle}
          onClose={() => setDeleting(null)}
        >
          <ConfirmModal
            title={confirmTitle}
            message={confirmMessage}
            submessage={confirmSubmessage}
            confirmLabel={confirmLabel}
            onConfirm={handleDelete}
            onCancel={() => setDeleting(null)}
            loading={formLoading}
          />
        </OperarioModal>
      )}

      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.message}
        </div>
      )}
    </>
  );
}
