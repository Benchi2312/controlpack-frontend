import { useState, useEffect, useCallback } from "react";
import api from "../services/api";
import ConfirmModal from "../components/common/ConfirmModal";
import { TableSkeleton } from "../components/common/Skeleton";

const INITIAL_FORM = {
  username: "",
  password: "",
  nombre_completo: "",
  rol: "operator",
  operario_id: "",
};

export default function UsuariosPage() {
  const [usuarios, setUsuarios] = useState([]);
  const [operarios, setOperarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);

  const fetchUsuarios = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get("/usuarios");
      setUsuarios(res.data);
    } catch {
      setError("No se pudieron cargar los datos. Intenta de nuevo.");
      showToast("Error al cargar usuarios.", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsuarios();
  }, [fetchUsuarios]);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchOperarios = async (editarUsuarioId) => {
    try {
      const params = {};
      if (editarUsuarioId) params.editar_usuario_id = editarUsuarioId;
      const res = await api.get("/usuarios/operarios-disponibles", { params });
      setOperarios(res.data);
    } catch {
      setOperarios([]);
    }
  };

  const handleCreate = async () => {
    setEditing(null);
    setForm(INITIAL_FORM);
    setErrors({});
    await fetchOperarios(null);
    setShowForm(true);
  };

  const handleEdit = async (u) => {
    setEditing(u);
    setForm({
      username: u.username,
      password: "",
      nombre_completo: u.nombre_completo,
      rol: u.rol,
      operario_id: u.operario_id || "",
    });
    setErrors({});
    await fetchOperarios(u.id);
    setShowForm(true);
  };

  const validate = () => {
    const errs = {};
    if (!form.username.trim()) errs.username = "El username es obligatorio.";
    if (!editing && !form.password) errs.password = "La contrasena es obligatoria.";
    if (form.password && form.password.length < 4) errs.password = "Minimo 4 caracteres.";
    if (!form.nombre_completo.trim()) errs.nombre_completo = "El nombre es obligatorio.";
    if (form.rol === "operator" && !form.operario_id) errs.operario_id = "Debe seleccionar un operario.";
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setFormLoading(true);
    try {
      const data = {
        username: form.username.trim(),
        nombre_completo: form.nombre_completo.trim(),
        rol: form.rol,
      };
      if (form.password) data.password = form.password;
      if (form.rol === "operator") data.operario_id = Number(form.operario_id);
      else data.operario_id = null;

      if (editing) {
        await api.put(`/usuarios/${editing.id}`, data);
        showToast("Usuario actualizado correctamente.");
      } else {
        await api.post("/usuarios", data);
        showToast("Usuario creado correctamente.");
      }
      setShowForm(false);
      setEditing(null);
      fetchUsuarios();
    } catch (err) {
      const msg = err.response?.data?.error || "Error al guardar el usuario.";
      showToast(msg, "error");
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setFormLoading(true);
    try {
      const res = await api.delete(`/usuarios/${deleting.id}`);
      showToast(res.data.mensaje);
      setDeleting(null);
      fetchUsuarios();
    } catch (err) {
      const msg = err.response?.data?.error || "Error al eliminar el usuario.";
      showToast(msg, "error");
    } finally {
      setFormLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: null }));
  };

  const formatDate = (iso) => {
    if (!iso) return "\u2014";
    return new Date(iso).toLocaleDateString("es-PE", { day: "2-digit", month: "short", year: "numeric" });
  };

  if (loading) {
    return <TableSkeleton columns={6} />;
  }

  return (
    <>
      <div className="page-header">
        <div className="page-header-left">
          <h2>Usuarios</h2>
          <p>Gestion de usuarios del sistema</p>
        </div>
        <button className="btn btn-primary" onClick={handleCreate}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Nuevo Usuario
        </button>
      </div>

      {error && (
        <div style={{ padding: "16px", marginBottom: "16px", borderRadius: "8px", background: "var(--red-50)", border: "1px solid var(--red-200)", color: "var(--red-600)" }}>
          {error}
        </div>
      )}

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Username</th>
              <th>Nombre Completo</th>
              <th>Rol</th>
              <th>Estado</th>
              <th>Creado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: "center", padding: "40px 20px", color: "var(--gray-400)" }}>
                  No hay usuarios registrados.
                </td>
              </tr>
            ) : (
              usuarios.map((u) => (
                <tr key={u.id} style={!u.activo ? { opacity: 0.55 } : undefined}>
                  <td><strong>{u.username}</strong></td>
                  <td>{u.nombre_completo}</td>
                  <td>
                    <span className={`badge ${u.rol === "admin" ? "badge-blue" : "badge-gray"}`}>
                      {u.rol === "admin" ? "Admin" : "Operario"}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${u.activo ? "badge-green" : "badge-red"}`}>
                      {u.activo ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td style={{ fontSize: "0.8125rem", color: "var(--gray-500)" }}>{formatDate(u.created_at)}</td>
                  <td>
                    <div className="table-actions">
                      <button className="btn btn-edit" onClick={() => handleEdit(u)}>
                        Editar
                      </button>
                      <button className="btn btn-delete" onClick={() => setDeleting(u)}>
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

      {showForm && (
        <div className="modal-overlay" onClick={() => { setShowForm(false); setEditing(null); }}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editing ? "Editar Usuario" : "Nuevo Usuario"}</h3>
              <button className="modal-close" onClick={() => { setShowForm(false); setEditing(null); }}>&times;</button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Username</label>
                  <input type="text" name="username" value={form.username} onChange={handleChange} placeholder="Nombre de usuario" disabled={formLoading} />
                  {errors.username && <small style={{ color: "var(--red-500)" }}>{errors.username}</small>}
                </div>
                <div className="form-group">
                  <label>{editing ? "Nueva Contrasena (dejar vacio para no cambiar)" : "Contrasena"}</label>
                  <input type="password" name="password" value={form.password} onChange={handleChange} placeholder="Contrasena" disabled={formLoading} />
                  {errors.password && <small style={{ color: "var(--red-500)" }}>{errors.password}</small>}
                </div>
                <div className="form-group">
                  <label>Nombre Completo</label>
                  <input type="text" name="nombre_completo" value={form.nombre_completo} onChange={handleChange} placeholder="Nombre completo" disabled={formLoading} />
                  {errors.nombre_completo && <small style={{ color: "var(--red-500)" }}>{errors.nombre_completo}</small>}
                </div>
                <div className="form-group">
                  <label>Rol</label>
                  <select name="rol" value={form.rol} onChange={handleChange} disabled={formLoading}>
                    <option value="operator">Operario</option>
                    <option value="admin">Administrador</option>
                  </select>
                </div>
                {form.rol === "operator" && (
                  <div className="form-group">
                    <label>Operario Vinculado</label>
                    <select name="operario_id" value={form.operario_id} onChange={handleChange} disabled={formLoading}>
                      <option value="">Seleccionar operario...</option>
                      {operarios.map((o) => (
                        <option key={o.id} value={o.id}>{o.codigo} - {o.nombre}</option>
                      ))}
                    </select>
                    {errors.operario_id && <small style={{ color: "var(--red-500)" }}>{errors.operario_id}</small>}
                    {operarios.length === 0 && (
                      <small style={{ color: "var(--gray-400)" }}>No hay operarios disponibles sin usuario vinculado.</small>
                    )}
                  </div>
                )}
                <div className="modal-footer" style={{ padding: "16px 0 0", borderTop: "none" }}>
                  <button type="button" className="btn btn-cancel" onClick={() => { setShowForm(false); setEditing(null); }} disabled={formLoading}>
                    Cancelar
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={formLoading}>
                    {formLoading ? "Guardando..." : editing ? "Actualizar" : "Crear"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {deleting && (
        <div className="modal-overlay" onClick={() => setDeleting(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-body">
              <ConfirmModal
                title={deleting.rol === "operator" && deleting.operario_tiene_ordenes ? "Desactivar usuario" : "Eliminar usuario"}
                message={deleting.rol === "operator" && deleting.operario_tiene_ordenes
                  ? `Desactivar al usuario "${deleting.username}"?`
                  : `Desea eliminar al usuario "${deleting.username}"?`}
                submessage={deleting.rol === "operator" && deleting.operario_tiene_ordenes
                  ? "El operario vinculado tiene ordenes asociadas. Se desactivaran ambos (no podran iniciar sesion), pero no se eliminaran los registros."
                  : deleting.rol === "operator"
                    ? "El operario vinculado tambien sera eliminado. Esta accion no se puede deshacer."
                    : "Esta accion no se puede deshacer."}
                confirmLabel={deleting.rol === "operator" && deleting.operario_tiene_ordenes ? "Desactivar" : "Eliminar"}
                onConfirm={handleDelete}
                onCancel={() => setDeleting(null)}
                loading={formLoading}
              />
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.message}
        </div>
      )}
    </>
  );
}
