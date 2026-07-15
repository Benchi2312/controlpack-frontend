import { useState, useEffect, useCallback } from "react";
import api from "../services/api";
import { useAuth } from "../contexts/AuthContext";

const PERMISOS = [
  { modulo: "Productos", admin: "Crear, Leer, Editar, Eliminar", operator: "Leer" },
  { modulo: "Operarios", admin: "Crear, Leer, Editar, Eliminar", operator: "Leer" },
  { modulo: "Ordenes de Produccion", admin: "Crear, Leer, Editar, Eliminar", operator: "Crear, Leer, Editar" },
  { modulo: "Empaques", admin: "Crear, Leer, Editar, Eliminar", operator: "Crear, Leer, Editar" },
  { modulo: "Inventario", admin: "Crear, Leer, Editar", operator: "Crear, Leer, Editar" },
  { modulo: "Usuarios", admin: "Crear, Leer, Editar, Eliminar", operator: "—" },
  { modulo: "Reportes", admin: "Leer, Exportar Excel/PDF", operator: "—" },
  { modulo: "Configuracion", admin: "Leer, Editar", operator: "Leer (solo lectura)" },
];

const isValidLogoUrl = (url) => {
  if (!url || !url.trim()) return true;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

export default function ConfiguracionPage() {
  const { isAdmin } = useAuth();

  const [empresa, setEmpresa] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);
  const [logoError, setLogoError] = useState(false);

  const [form, setForm] = useState({
    nombre_empresa: "",
    logo_url: "",
    direccion: "",
    telefono: "",
  });

  const fetchEmpresa = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get("/configuracion/empresa");
      setEmpresa(res.data);
      setForm({
        nombre_empresa: res.data.nombre_empresa || "",
        logo_url: res.data.logo_url || "",
        direccion: res.data.direccion || "",
        telefono: res.data.telefono || "",
      });
    } catch {
      setError("No se pudo cargar la configuracion.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEmpresa();
  }, [fetchEmpresa]);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (name === "logo_url") setLogoError(false);
  };

  const logoUrlValid = isValidLogoUrl(form.logo_url);
  const showLogoPreview = form.logo_url.trim() && logoUrlValid;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.logo_url.trim() && !logoUrlValid) {
      setLogoError(true);
      showToast("La URL del logo no es valida. Debe empezar con http:// o https://", "error");
      return;
    }
    setSaving(true);
    try {
      const res = await api.put("/configuracion/empresa", {
        nombre_empresa: form.nombre_empresa.trim(),
        logo_url: form.logo_url.trim() || null,
        direccion: form.direccion.trim() || null,
        telefono: form.telefono.trim() || null,
      });
      setEmpresa(res.data.empresa);
      showToast("Datos guardados correctamente.");
    } catch (err) {
      const msg = err.response?.data?.error || "Error al guardar.";
      showToast(msg, "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <>
        <div className="page-header">
          <div className="page-header-left">
            <h2>Configuracion</h2>
            <p>Cargando configuracion...</p>
          </div>
        </div>
        <div className="section-card" style={{ marginBottom: "24px" }}>
          <div className="section-header">
            <div className="skeleton" style={{ height: 18, width: 180, borderRadius: 4 }} />
          </div>
          <div className="section-body" style={{ display: "grid", gap: 16, maxWidth: 600 }}>
            {[160, 180, 140, 130].map((w, i) => (
              <div key={i}>
                <div className="skeleton" style={{ height: 12, width: w, borderRadius: 4, marginBottom: 8 }} />
                <div className="skeleton" style={{ height: 38, width: "100%", borderRadius: 6 }} />
              </div>
            ))}
            <div><div className="skeleton" style={{ height: 36, width: 150, borderRadius: 6 }} /></div>
          </div>
        </div>
        <div className="section-card">
          <div className="section-header">
            <div className="skeleton" style={{ height: 18, width: 160, borderRadius: 4 }} />
          </div>
          <div className="section-body" style={{ padding: 0 }}>
            <div style={{ padding: "14px 20px" }}>
              {[1, 2, 3, 4, 5].map((r) => (
                <div key={r} className="skeleton-row">
                  <div className="skeleton-cell wide skeleton" />
                  <div className="skeleton-cell skeleton" />
                  <div className="skeleton-cell skeleton" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="page-header">
        <div className="page-header-left">
          <h2>Configuracion</h2>
          <p>Parametros generales del sistema</p>
        </div>
      </div>

      {error && (
        <div style={{ padding: "16px", marginBottom: "16px", borderRadius: "8px", background: "var(--red-50)", border: "1px solid var(--red-200)", color: "var(--red-600)" }}>
          {error}
        </div>
      )}

      <div className="section-card" style={{ marginBottom: "24px" }}>
        <div className="section-header">
          <h3>Datos de la Empresa</h3>
          {!isAdmin && <span style={{ fontSize: "0.8125rem", color: "var(--gray-400)" }}>Modo solo lectura</span>}
        </div>
        <div className="section-body">
          {isAdmin ? (
            <form onSubmit={handleSubmit} style={{ display: "grid", gap: "16px", maxWidth: 600 }}>
              <div className="form-group">
                <label>Nombre de la Empresa</label>
                <input type="text" name="nombre_empresa" value={form.nombre_empresa} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>URL del Logo (opcional)</label>
                <input
                  type="text"
                  name="logo_url"
                  value={form.logo_url}
                  onChange={handleChange}
                  placeholder="https://ejemplo.com/logo.png"
                  style={logoError ? { borderColor: "var(--red-500)" } : undefined}
                />
                {logoError && (
                  <div style={{ fontSize: "0.8125rem", color: "var(--red-500)", marginTop: 4 }}>
                    La URL debe empezar con http:// o https://
                  </div>
                )}
                {showLogoPreview && (
                  <div style={{ marginTop: 8, display: "flex", alignItems: "center", gap: 12 }}>
                    <img
                      src={form.logo_url.trim()}
                      alt="Preview del logo"
                      style={{ width: 60, height: 60, objectFit: "contain", borderRadius: 8, border: "1px solid var(--gray-200)", background: "#fff" }}
                      onError={() => setLogoError(true)}
                      onLoad={() => setLogoError(false)}
                    />
                    <span style={{ fontSize: "0.8125rem", color: "var(--gray-500)" }}>Preview del logo</span>
                  </div>
                )}
              </div>
              <div className="form-group">
                <label>Direccion</label>
                <input type="text" name="direccion" value={form.direccion} onChange={handleChange} placeholder="Direccion de la planta" />
              </div>
              <div className="form-group">
                <label>Telefono</label>
                <input type="text" name="telefono" value={form.telefono} onChange={handleChange} placeholder="Numero de contacto" />
              </div>
              <div>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? "Guardando..." : "Guardar Cambios"}
                </button>
              </div>
            </form>
          ) : (
            <div style={{ display: "grid", gap: "12px", maxWidth: 600, fontSize: "0.9375rem" }}>
              <div>
                <div style={{ fontSize: "0.8125rem", color: "var(--gray-500)", marginBottom: 2 }}>Empresa</div>
                <div>{empresa?.nombre_empresa || "—"}</div>
              </div>
              <div>
                <div style={{ fontSize: "0.8125rem", color: "var(--gray-500)", marginBottom: 2 }}>Logo</div>
                {empresa?.logo_url ? (
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <img
                      src={empresa.logo_url}
                      alt="Logo de la empresa"
                      style={{ width: 60, height: 60, objectFit: "contain", borderRadius: 8, border: "1px solid var(--gray-200)", background: "#fff" }}
                      onError={(e) => { e.target.style.display = "none"; }}
                    />
                    <span style={{ color: "var(--gray-500)", fontSize: "0.8125rem" }}>{empresa.logo_url}</span>
                  </div>
                ) : (
                  "No configurado"
                )}
              </div>
              <div>
                <div style={{ fontSize: "0.8125rem", color: "var(--gray-500)", marginBottom: 2 }}>Direccion</div>
                <div>{empresa?.direccion || "—"}</div>
              </div>
              <div>
                <div style={{ fontSize: "0.8125rem", color: "var(--gray-500)", marginBottom: 2 }}>Telefono</div>
                <div>{empresa?.telefono || "—"}</div>
              </div>
            </div>
          )}
        </div>
      </div>

      {isAdmin && (
        <div className="section-card">
          <div className="section-header">
            <h3>Roles y Permisos</h3>
          </div>
          <div className="section-body" style={{ padding: 0 }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Modulo</th>
                  <th>Admin</th>
                  <th>Operator</th>
                </tr>
              </thead>
              <tbody>
                {PERMISOS.map((p) => (
                  <tr key={p.modulo}>
                    <td><strong>{p.modulo}</strong></td>
                    <td><span className="badge badge-green">{p.admin}</span></td>
                    <td><span className="badge badge-blue">{p.operator}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ padding: "12px 20px", fontSize: "0.8125rem", color: "var(--gray-400)", borderTop: "1px solid var(--gray-100)" }}>
            Esta tabla es informativa. Los permisos estan definidos en el sistema y no son editables desde aqui.
          </div>
        </div>
      )}

      {!isAdmin && (
        <div className="section-card">
          <div className="section-header">
            <h3>Roles y Permisos</h3>
          </div>
          <div className="section-body">
            <div style={{ padding: "24px", textAlign: "center", color: "var(--gray-400)" }}>
              Seccion restringida para administradores.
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
