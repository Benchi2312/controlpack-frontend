import { useState } from "react";

const INITIAL_FORM = {
  tipo: "",
  cantidad: "",
  notas: "",
};

const TIPOS = ["entrada", "salida", "ajuste"];

export default function AjusteStockForm({ producto, onSubmit, onCancel, loading }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const errs = {};
    if (!form.tipo) errs.tipo = "El tipo es obligatorio.";
    if (form.cantidad === "" || form.cantidad === null) errs.cantidad = "La cantidad es obligatoria.";
    else if (Number(form.cantidad) < 1) errs.cantidad = "La cantidad debe ser mayor a 0.";
    if (form.tipo === "salida" && Number(form.cantidad) > producto.stock) {
      errs.cantidad = `Stock insuficiente. Stock actual: ${producto.stock}.`;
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
    onSubmit({
      producto_id: producto.id,
      tipo: form.tipo,
      cantidad: Number(form.cantidad),
      notas: form.notas.trim() || null,
    });
  };

  const stockResultante = () => {
    if (form.cantidad === "" || !form.tipo) return null;
    const cant = Number(form.cantidad);
    if (form.tipo === "salida") return producto.stock - cant;
    return producto.stock + cant;
  };

  const resultado = stockResultante();

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label>Producto</label>
        <input
          type="text"
          value={`${producto.codigo} - ${producto.nombre} (Stock actual: ${producto.stock})`}
          disabled
          style={{ background: "var(--gray-50)", color: "var(--gray-500)" }}
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Tipo de Movimiento</label>
          <select name="tipo" value={form.tipo} onChange={handleChange} disabled={loading}>
            <option value="">Seleccionar tipo...</option>
            {TIPOS.map((t) => (
              <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
            ))}
          </select>
          {errors.tipo && <small style={{ color: "var(--red-500)" }}>{errors.tipo}</small>}
        </div>
        <div className="form-group">
          <label>Cantidad</label>
          <input
            type="number"
            name="cantidad"
            value={form.cantidad}
            onChange={handleChange}
            min="1"
            disabled={loading}
          />
          {errors.cantidad && <small style={{ color: "var(--red-500)" }}>{errors.cantidad}</small>}
        </div>
      </div>

      {resultado !== null && (
        <div style={{
          padding: "12px 16px",
          borderRadius: "var(--radius)",
          background: resultado < 0 ? "var(--red-50)" : "var(--blue-50)",
          marginBottom: "18px",
          fontSize: "0.875rem",
          fontWeight: 600,
          color: resultado < 0 ? "var(--red-600)" : "var(--blue-700)",
        }}>
          Stock resultante: {resultado} {resultado < 0 && "\u2014 No se permiten stocks negativos"}
        </div>
      )}

      <div className="form-group">
        <label>Notas (opcional)</label>
        <textarea
          name="notas"
          value={form.notas}
          onChange={handleChange}
          placeholder="Motivo del ajuste..."
          rows="3"
          disabled={loading}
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
          {loading ? "Procesando..." : "Aplicar Ajuste"}
        </button>
      </div>
    </form>
  );
}
