import { useState, useEffect, useCallback } from "react";
import api from "../services/api";
import EmpaqueTable from "../components/empaques/EmpaqueTable";
import EmpaqueForm from "../components/empaques/EmpaqueForm";
import EmpaqueModal from "../components/empaques/EmpaqueModal";
import ConfirmDialog from "../components/empaques/ConfirmDialog";
import { useAuth } from "../contexts/AuthContext";

export default function EmpaquesPage() {
  const { isAdmin } = useAuth();
  const [empaques, setEmpaques] = useState([]);
  const [ordenes, setOrdenes] = useState([]);
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [filtroEstado, setFiltroEstado] = useState("");
  const [filtroFecha, setFiltroFecha] = useState("");

  const [error, setError] = useState(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (filtroEstado) params.estado = filtroEstado;
      if (filtroFecha) params.fecha = filtroFecha;
      const [resEmp, resOrd, resProd] = await Promise.all([
        api.get("/empaques", { params }),
        api.get("/ordenes"),
        api.get("/productos"),
      ]);
      setEmpaques(resEmp.data);
      setOrdenes(resOrd.data);
      setProductos(resProd.data);
    } catch {
      setError("No se pudieron cargar los datos. Intenta de nuevo.");
      showToast("Error al cargar datos.", "error");
    } finally {
      setLoading(false);
    }
  }, [filtroEstado, filtroFecha]);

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

  const handleEdit = (empaque) => {
    setEditing(empaque);
    setShowForm(true);
  };

  const handleFormSubmit = async (data) => {
    setFormLoading(true);
    try {
      if (editing) {
        await api.put(`/empaques/${editing.id}`, data);
        showToast("Empaque actualizado correctamente.");
      } else {
        await api.post("/empaques", data);
        showToast("Empaque creado correctamente.");
      }
      setShowForm(false);
      setEditing(null);
      fetchAll();
    } catch (err) {
      const msg = err.response?.data?.error || "Error al guardar el empaque.";
      showToast(msg, "error");
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setFormLoading(true);
    try {
      await api.delete(`/empaques/${deleting.id}`);
      showToast("Empaque eliminado correctamente.");
      setDeleting(null);
      fetchAll();
    } catch (err) {
      const msg = err.response?.data?.error || "Error al eliminar el empaque.";
      showToast(msg, "error");
    } finally {
      setFormLoading(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <div className="page-header-left">
          <h2>{isAdmin ? "Empaques" : "Mis Empaques"}</h2>
          <p>{isAdmin ? "Gestion de empaquetado de ordenes finalizadas" : "Empaquetado de ordenes asignadas"}</p>
        </div>
        <button className="btn btn-primary" onClick={handleCreate}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Nuevo Empaque
        </button>
      </div>

      {error && (
        <div style={{ padding: "16px", marginBottom: "16px", borderRadius: "8px", background: "var(--red-50)", border: "1px solid var(--red-200)", color: "var(--red-600)" }}>
          {error}
        </div>
      )}

      <EmpaqueTable
        empaques={empaques}
        ordenes={ordenes}
        productos={productos}
        onEdit={handleEdit}
        onDelete={setDeleting}
        loading={loading}
        filtroEstado={filtroEstado}
        onFiltroEstadoChange={setFiltroEstado}
        filtroFecha={filtroFecha}
        onFiltroFechaChange={setFiltroFecha}
      />

      {showForm && (
        <EmpaqueModal
          title={editing ? "Editar Empaque" : "Nuevo Empaque"}
          onClose={() => { setShowForm(false); setEditing(null); }}
        >
          <EmpaqueForm
            empaque={editing}
            onSubmit={handleFormSubmit}
            onCancel={() => { setShowForm(false); setEditing(null); }}
            loading={formLoading}
          />
        </EmpaqueModal>
      )}

      {deleting && (
        <EmpaqueModal
          title="Confirmar Eliminacion"
          onClose={() => setDeleting(null)}
        >
          <ConfirmDialog
            title="Eliminar empaque"
            message={`Desea eliminar el empaque "${deleting.codigo}"?`}
            submessage="Esta accion no se puede deshacer."
            onConfirm={handleDelete}
            onCancel={() => setDeleting(null)}
            loading={formLoading}
          />
        </EmpaqueModal>
      )}

      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.message}
        </div>
      )}
    </>
  );
}
