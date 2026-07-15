import { useState, useEffect } from "react";
import api from "../../services/api";

const INITIAL_FORM = {
  codigo: "",
  orden_id: "",
  tipo_empaque: "",
  cantidad: "",
  estado: "Pendiente",
};

const ESTADOS = ["Pendiente", "En proceso", "Empacado"];
const ESTADOS_CREATE = ["Pendiente", "En proceso"];
const TIPOS = ["Cajon", "Caja", "Bolsa", "Sobre", "Palet", "Otros"];

export default function EmpaqueForm({ empaque, onSubmit, onCancel, loading }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [ordenes, setOrdenes] = useState([]);
  const [productos, setProductos] = useState([]);
  const [loadingLists, setLoadingLists] = useState(true);
  const [productoSeleccionado, setProductoSeleccionado] = useState(null);

  useEffect(() => {
    const loadLists = async () => {
      try {
        const params = {};
        if (empaque?.orden_id) params.editar_orden_id = empaque.orden_id;
        const [resOrd, resProd] = await Promise.all([
          api.get("/empaques/ordenes-disponibles", { params }),
          api.get("/productos"),
        ]);
        setOrdenes(resOrd.data);
        setProductos(resProd.data);
      } catch {
        // lists failed to load
      } finally {
        setLoadingLists(false);
      }
    };
    loadLists();
  }, [empaque?.orden_id]);

  useEffect(() => {
    if (empaque) {
      setForm({
        codigo: empaque.codigo || "",
        orden_id: empaque.orden_id || "",
        tipo_empaque: empaque.tipo_empaque || "",
        cantidad: empaque.cantidad ?? "",
        estado: empaque.estado || "Pendiente",
      });
    } else {
      setForm(INITIAL_FORM);
    }
    setErrors({});
  }, [empaque]);

  useEffect(() => {
    if (form.orden_id) {
      const orden = ordenes.find((o) => o.id === Number(form.orden_id));
      if (orden) {
        const prod = productos.find((p) => p.id === orden.producto_id);
        setProductoSeleccionado(prod || null);
      } else {
        setProductoSeleccionado(null);
      }
    } else {
      setProductoSeleccionado(null);
    }
  }, [form.orden_id, ordenes, productos]);

  useEffect(() => {
    if (!empaque && form.orden_id) {
      const orden = ordenes.find((o) => o.id === Number(form.orden_id));
      if (orden) {
        setForm((prev) => ({ ...prev, cantidad: orden.cantidad }));
      }
    }
  }, [form.orden_id, ordenes, empaque]);

  const validate = () => {
    const errs = {};
    if (!form.codigo.trim()) errs.codigo = "El codigo es obligatorio.";
    if (!form.orden_id) errs.orden_id = "La orden es obligatoria.";
    if (!form.tipo_empaque) errs.tipo_empaque = "El tipo de empaque es obligatorio.";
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
    onSubmit({
      codigo: form.codigo.trim(),
      tipo_empaque: form.tipo_empaque,
      estado: form.estado,
      ...(empaque ? {} : {
        orden_id: Number(form.orden_id),
        cantidad: Number(form.cantidad),
      }),
    });
  };

  if (loadingLists) {
    return (
      <div className="loader-inline">
        <div className="loader-spinner" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label>Codigo</label>
        <input
          type="text"
          name="codigo"
          value={form.codigo}
          onChange={handleChange}
          placeholder="Ej: EMP-001"
          disabled={loading}
        />
        {errors.codigo && <small style={{ color: "var(--red-500)" }}>{errors.codigo}</small>}
      </div>

      <div className="form-group">
        <label>Orden de Produccion (solo Finalizadas sin empaque)</label>
        <select name="orden_id" value={form.orden_id} onChange={handleChange} disabled={loading || !!empaque}>
          <option value="">Seleccionar orden...</option>
          {ordenes.map((o) => (
            <option key={o.id} value={o.id}>{o.codigo}</option>
          ))}
        </select>
        {errors.orden_id && <small style={{ color: "var(--red-500)" }}>{errors.orden_id}</small>}
        {!empaque && ordenes.length === 0 && (
          <small style={{ color: "var(--gray-400)" }}>No hay ordenes finalizadas disponibles.</small>
        )}
      </div>

      <div className="form-group">
        <label>Producto (automatico desde la orden)</label>
        <input
          type="text"
          value={productoSeleccionado ? `${productoSeleccionado.codigo} - ${productoSeleccionado.nombre}` : "Selecciona una orden primero"}
          disabled
          style={{ background: "var(--gray-50)", color: "var(--gray-500)" }}
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Tipo de Empaque</label>
          <select name="tipo_empaque" value={form.tipo_empaque} onChange={handleChange} disabled={loading}>
            <option value="">Seleccionar tipo...</option>
            {TIPOS.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          {errors.tipo_empaque && <small style={{ color: "var(--red-500)" }}>{errors.tipo_empaque}</small>}
        </div>
        <div className="form-group">
          <label>Cantidad (de la orden)</label>
          <input
            type="number"
            name="cantidad"
            value={form.cantidad}
            readOnly
            disabled
            style={{ background: "var(--gray-50)", color: "var(--gray-500)", cursor: "not-allowed" }}
          />
          {errors.cantidad && <small style={{ color: "var(--red-500)" }}>{errors.cantidad}</small>}
        </div>
      </div>

      <div className="form-group">
        <label>Estado</label>
        <select name="estado" value={form.estado} onChange={handleChange} disabled={loading}>
          {(empaque ? ESTADOS : ESTADOS_CREATE).map((e) => (
            <option key={e} value={e}>{e}</option>
          ))}
        </select>
        {errors.estado && <small style={{ color: "var(--red-500)" }}>{errors.estado}</small>}
      </div>

      <div className="modal-footer" style={{ padding: "16px 0 0", borderTop: "none" }}>
        <button type="button" className="btn btn-cancel" onClick={onCancel} disabled={loading}>
          Cancelar
        </button>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? "Guardando..." : empaque ? "Actualizar" : "Crear"}
        </button>
      </div>
    </form>
  );
}
