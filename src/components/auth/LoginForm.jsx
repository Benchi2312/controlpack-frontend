import { useState } from "react";

export default function LoginForm({ onSubmit, loading }) {
  const [form, setForm] = useState({ username: "", password: "" });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: null }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.username.trim()) errs.username = "El usuario es obligatorio.";
    if (!form.password) errs.password = "La contrasena es obligatoria.";
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    onSubmit(form.username.trim(), form.password);
  };

  return (
    <form onSubmit={handleSubmit} style={{ width: "100%" }} noValidate>
      <div className="form-group">
        <label htmlFor="login-username">Usuario</label>
        <input
          id="login-username"
          type="text"
          name="username"
          value={form.username}
          onChange={handleChange}
          placeholder="Ingrese su usuario"
          disabled={loading}
          autoFocus
          autoComplete="username"
          aria-required="true"
          aria-invalid={!!errors.username}
          aria-describedby={errors.username ? "error-username" : undefined}
        />
        {errors.username && (
          <small id="error-username" role="alert" style={{ color: "var(--red-500)" }}>
            {errors.username}
          </small>
        )}
      </div>
      <div className="form-group">
        <label htmlFor="login-password">Contrasena</label>
        <input
          id="login-password"
          type="password"
          name="password"
          value={form.password}
          onChange={handleChange}
          placeholder="Ingrese su contrasena"
          disabled={loading}
          autoComplete="current-password"
          aria-required="true"
          aria-invalid={!!errors.password}
          aria-describedby={errors.password ? "error-password" : undefined}
        />
        {errors.password && (
          <small id="error-password" role="alert" style={{ color: "var(--red-500)" }}>
            {errors.password}
          </small>
        )}
      </div>
      <button
        type="submit"
        className="btn btn-primary"
        disabled={loading}
        style={{ width: "100%", marginTop: "8px" }}
        aria-busy={loading}
      >
        {loading ? "Ingresando..." : "Iniciar Sesion"}
      </button>
    </form>
  );
}
