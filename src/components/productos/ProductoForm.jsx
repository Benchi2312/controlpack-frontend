import { useState, useEffect } from "react";

const INITIAL_FORM = {
  codigo: "",
  nombre: "",
  categoria: "",
  stock: "",
  precio: "",
};

export default function ProductoForm({ producto, onSubmit, onCancel, loading }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (producto) {
      setForm({
        codigo: producto.codigo || "",
        nombre: producto.nombre || "",
        categoria: producto.categoria || "",
        stock: producto.stock ?? "",
        precio: producto.precio ?? "",
      });
    } else {
      setForm(INITIAL_FORM);
    }
    setErrors({});
  }, [producto]);

  const validate = () => {
    const errs = {};
    if (!form.codigo.trim()) errs.codigo = "El codigo es obligatorio.";
    if (!form.nombre.trim()) errs.nombre = "El nombre es obligatorio.";
    if (form.stock === "" || form.stock === null) errs.stock = "El stock es obligatorio.";
    else if (Number(form.stock) < 0) errs.stock = "El stock no puede ser negativo.";
    if (form.precio === "" || form.precio === null) errs.precio = "El precio es obligatorio.";
    else if (Number(form.precio) <= 0) errs.precio = "El precio debe ser mayor a 0.";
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
      nombre: form.nombre.trim(),
      categoria: form.categoria.trim() || null,
      stock: Number(form.stock),
      precio: Number(form.precio),
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-row">
        <div className="form-group">
          <label>Codigo</label>
          <input
            type="text"
            name="codigo"
            value={form.codigo}
            onChange={handleChange}
            placeholder="Ej: PRD-001"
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
            placeholder="Nombre del producto"
            disabled={loading}
          />
          {errors.nombre && <small style={{ color: "var(--color-danger)" }}>{errors.nombre}</small>}
        </div>
      </div>

      <div className="form-group">
        <label>Categoria</label>
        <input
          type="text"
          name="categoria"
          value={form.categoria}
          onChange={handleChange}
          placeholder="Ej: Carton, plastico, papel"
          disabled={loading}
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Stock</label>
          <input
            type="number"
            name="stock"
            value={form.stock}
            onChange={handleChange}
            min="0"
            disabled={loading}
          />
          {errors.stock && <small style={{ color: "var(--color-danger)" }}>{errors.stock}</small>}
        </div>
        <div className="form-group">
          <label>Precio (S/)</label>
          <input
            type="number"
            name="precio"
            value={form.precio}
            onChange={handleChange}
            min="0.01"
            step="0.01"
            disabled={loading}
          />
          {errors.precio && <small style={{ color: "var(--color-danger)" }}>{errors.precio}</small>}
        </div>
      </div>

      <div className="modal-footer" style={{ padding: "16px 0 0", borderTop: "none" }}>
        <button type="button" className="btn btn-cancel" onClick={onCancel} disabled={loading}>
          Cancelar
        </button>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? "Guardando..." : producto ? "Actualizar" : "Crear"}
        </button>
      </div>
    </form>
  );
}
