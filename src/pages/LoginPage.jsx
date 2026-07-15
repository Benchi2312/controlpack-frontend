import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import LoginForm from "../components/auth/LoginForm";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (username, password) => {
    setLoading(true);
    setError(null);
    try {
      await login(username, password);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      const msg = err.response?.data?.error || "Error al iniciar sesion.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "var(--gray-100)",
    }}>
      <div style={{
        width: "100%",
        maxWidth: "400px",
        padding: "40px",
        background: "#fff",
        borderRadius: "var(--radius-lg)",
        boxShadow: "var(--shadow-lg)",
      }}>
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <div style={{
            width: "56px",
            height: "56px",
            background: "var(--blue-600)",
            borderRadius: "var(--radius)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 16px",
          }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
            </svg>
          </div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--gray-900)" }}>ControlPack</h1>
          <p style={{ fontSize: "0.875rem", color: "var(--gray-500)", marginTop: "4px" }}>Sistema de Gestion de Produccion</p>
        </div>

        {error && (
          <div style={{
            padding: "10px 14px",
            background: "var(--red-50)",
            border: "1px solid var(--red-500)",
            borderRadius: "var(--radius)",
            color: "var(--red-600)",
            fontSize: "0.875rem",
            marginBottom: "18px",
          }}>
            {error}
          </div>
        )}

        <LoginForm onSubmit={handleSubmit} loading={loading} />
      </div>
    </div>
  );
}
