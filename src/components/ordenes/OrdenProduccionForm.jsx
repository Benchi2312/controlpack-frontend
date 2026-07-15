import { useState, useEffect } from "react";
import api from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";

const INITIAL_FORM = {
  codigo: "",
  producto_id: "",
  operario_id: "",
  cantidad: "",
  estado: "Pendiente",
  observaciones: "",
};

const ESTADOS = ["Pendiente", "En proceso", "Finalizada", "Cancelada"];

export default function OrdenProduccionForm({ orden, onSubmit, onCancel, loading }) {
  const { isAdmin } = useAuth();
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [productos, setProductos] = useState([]);
  const [operarios, setOperarios] = useState([]);
  const [loadingLists, setLoadingLists] = useState(true);

  useEffect(() => {
    const loadLists = async () => {
      try {
        const [resProd, resOpr] = await Promise.all([
          api.get("/productos"),
          api.get("/operarios?activos=true"),
        ]);
        setProductos(resProd.data);
        setOperarios(resOpr.data);
      } catch {
        // lists failed to load
      } finally {
        setLoadingLists(false);
      }
    };
    loadLists();
  }, []);

  useEffect(() => {
    if (orden) {
      setForm({
        codigo: orden.codigo || "",
        producto_id: orden.producto_id || "",
        operario_id: orden.operario_id || "",
        cantidad: orden.cantidad ?? "",
        estado: orden.estado || "Pendiente",
        observaciones: orden.observaciones || "",
      });
    } else {
      setForm(INITIAL_FORM);
    }
    setErrors({});
  }, [orden]);

  const validate = () => {
    const errs = {};
    if (!form.codigo.trim()) errs.codigo = "El codigo es obligatorio.";
    if (!form.producto_id) errs.producto_id = "El producto es obligatorio.";
    if (!form.operario_id) errs.operario_id = "El operario es obligatorio.";
    if (form.cantidad === "" || form.cantidad === null) errs.cantidad = "La cantidad es obligatoria.";
    else if (Number(form.cantidad) < 1) errs.cantidad = "La cantidad debe ser mayor a 0.";
    if (!form.estado) errs.estado = "El estado es obligatorio.";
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
    if (operatorReadonly) {
      onSubmit({ estado: form.estado });
    } else {
      onSubmit({
        codigo: form.codigo.trim(),
        producto_id: Number(form.producto_id),
        operario_id: Number(form.operario_id),
        cantidad: Number(form.cantidad),
        estado: form.estado,
        observaciones: form.observaciones.trim() || null,
      });
    }
  };

  if (loadingLists) {
    return (
      <div className="loader-inline">
        <div className="loader-spinner" />
      </div>
    );
  }

  const operatorReadonly = !!orden && !isAdmin;

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label>Codigo</label>
        <input
          type="text"
          name="codigo"
          value={form.codigo}
          onChange={handleChange}
          placeholder="Ej: ORD-001"
          disabled={loading || operatorReadonly}
        />
        {errors.codigo && <small style={{ color: "var(--red-500)" }}>{errors.codigo}</small>}
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Producto</label>
          <select name="producto_id" value={form.producto_id} onChange={handleChange} disabled={loading || operatorReadonly}>
            <option value="">Seleccionar producto...</option>
            {productos.map((p) => (
              <option key={p.id} value={p.id}>{p.nombre}</option>
            ))}
          </select>
          {errors.producto_id && <small style={{ color: "var(--red-500)" }}>{errors.producto_id}</small>}
        </div>
        <div className="form-group">
          <label>Operario</label>
          <select name="operario_id" value={form.operario_id} onChange={handleChange} disabled={loading || operatorReadonly}>
            <option value="">Seleccionar operario...</option>
            {operarios.map((o) => (
              <option key={o.id} value={o.id}>{o.nombre}</option>
            ))}
          </select>
          {errors.operario_id && <small style={{ color: "var(--red-500)" }}>{errors.operario_id}</small>}
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Cantidad</label>
          <input
            type="number"
            name="cantidad"
            value={form.cantidad}
            onChange={handleChange}
            min="1"
            disabled={loading || operatorReadonly}
          />
          {errors.cantidad && <small style={{ color: "var(--red-500)" }}>{errors.cantidad}</small>}
        </div>
        <div className="form-group">
          <label>Estado</label>
          <select name="estado" value={form.estado} onChange={handleChange} disabled={loading}>
            {ESTADOS.map((e) => (
              <option key={e} value={e}>{e}</option>
            ))}
          </select>
          {errors.estado && <small style={{ color: "var(--red-500)" }}>{errors.estado}</small>}
        </div>
      </div>

      <div className="form-group">
        <label>Observaciones</label>
        <textarea
          name="observaciones"
          value={form.observaciones}
          onChange={handleChange}
          placeholder="Notas adicionales (opcional)"
          rows="3"
          disabled={loading || operatorReadonly}
          style={{
            width: "100%",
            padding: "9px 14px",
            border: "1px solid var(--gray-300)",
            borderRadius: "var(--radius)",
            fontSize: "0.875rem",
            resize: "vertical",
          }}
        />
      </div>

      <div className="modal-footer" style={{ padding: "16px 0 0", borderTop: "none" }}>
        <button type="button" className="btn btn-cancel" onClick={onCancel} disabled={loading}>
          Cancelar
        </button>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? "Guardando..." : orden ? "Actualizar" : "Crear"}
        </button>
      </div>
    </form>
  );
}
