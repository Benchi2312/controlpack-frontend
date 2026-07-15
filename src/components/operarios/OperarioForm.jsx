import { useState, useEffect } from "react";

const INITIAL_FORM = {
  codigo: "",
  nombre: "",
  area: "",
  turno: "",
  username: "",
  password: "",
};

const TURNOS = ["Manana", "Tarde", "Noche"];

export default function OperarioForm({ operario, onSubmit, onCancel, loading }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (operario) {
      setForm({
        codigo: operario.codigo || "",
        nombre: operario.nombre || "",
        area: operario.area || "",
        turno: operario.turno || "",
        username: "",
        password: "",
      });
    } else {
      setForm(INITIAL_FORM);
    }
    setErrors({});
  }, [operario]);

  const validate = () => {
    const errs = {};
    if (!form.codigo.trim()) errs.codigo = "El codigo es obligatorio.";
    if (!form.nombre.trim()) errs.nombre = "El nombre es obligatorio.";
    if (!form.area.trim()) errs.area = "El area es obligatoria.";
    if (!form.turno) errs.turno = "El turno es obligatorio.";
    if (!operario) {
      if (!form.username.trim()) errs.username = "El usuario es obligatorio.";
      if (!form.password.trim()) errs.password = "La contrasena es obligatoria.";
      else if (form.password.length < 4) errs.password = "Minimo 4 caracteres.";
    }
    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    const payload = {
      codigo: form.codigo.trim(),
      nombre: form.nombre.trim(),
      area: form.area.trim(),
      turno: form.turno,
    };
    if (!operario) {
      payload.username = form.username.trim();
      payload.password = form.password;
    }
    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit}>
      <div style={{ marginBottom: "8px", fontSize: "13px", fontWeight: "600", color: "var(--gray-500)", textTransform: "uppercase", letterSpacing: "0.5px" }}>
        Datos de Planta
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Codigo</label>
          <input
            type="text"
            name="codigo"
            value={form.codigo}
            onChange={handleChange}
            placeholder="Ej: OPR-001"
            disabled={loading}
          />
          {errors.codigo && <small style={{ color: "var(--color-danger)" }}>{errors.codigo}</small>}
        </div>
        <div className="form-group">
          <label>Nombre</label>
          <input
            type="text"
            name="nombre"
            value={form.nombre}
            onChange={handleChange}
            placeholder="Nombre completo"
            disabled={loading}
          />
          {errors.nombre && <small style={{ color: "var(--color-danger)" }}>{errors.nombre}</small>}
        </div>
      </div>

      <div className="form-group">
        <label>Area</label>
        <input
          type="text"
          name="area"
          value={form.area}
          onChange={handleChange}
          placeholder="Ej: Produccion, Empaque, Control"
          disabled={loading}
        />
        {errors.area && <small style={{ color: "var(--color-danger)" }}>{errors.area}</small>}
      </div>

      <div className="form-group">
        <label>Turno</label>
        <select name="turno" value={form.turno} onChange={handleChange} disabled={loading}>
          <option value="">Seleccionar turno...</option>
          {TURNOS.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        {errors.turno && <small style={{ color: "var(--color-danger)" }}>{errors.turno}</small>}
      </div>

      {!operario && (
        <>
          <div style={{ marginTop: "20px", marginBottom: "8px", paddingTop: "16px", borderTop: "1px solid var(--gray-200)", fontSize: "13px", fontWeight: "600", color: "var(--gray-500)", textTransform: "uppercase", letterSpacing: "0.5px" }}>
            Datos de Acceso
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Usuario</label>
              <input
                type="text"
                name="username"
                value={form.username}
                onChange={handleChange}
                placeholder="Nombre de usuario para login"
                disabled={loading}
              />
              {errors.username && <small style={{ color: "var(--color-danger)" }}>{errors.username}</small>}
            </div>
            <div className="form-group">
              <label>Contrasena</label>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Minimo 4 caracteres"
                disabled={loading}
              />
              {errors.password && <small style={{ color: "var(--color-danger)" }}>{errors.password}</small>}
            </div>
          </div>
        </>
      )}

      <div className="modal-footer" style={{ padding: "16px 0 0", borderTop: "none" }}>
        <button type="button" className="btn btn-cancel" onClick={onCancel} disabled={loading}>
          Cancelar
        </button>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? "Guardando..." : operario ? "Actualizar" : "Crear"}
        </button>
      </div>
    </form>
  );
}
