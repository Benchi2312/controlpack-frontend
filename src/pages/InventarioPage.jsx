import { useState, useEffect, useCallback } from "react";
import api from "../services/api";
import InventarioTable from "../components/inventario/InventarioTable";
import MovimientosTable from "../components/inventario/MovimientosTable";
import AjusteStockForm from "../components/inventario/AjusteStockForm";
import AjusteStockModal from "../components/inventario/AjusteStockModal";

const TABS = [
  { key: "inventario", label: "Inventario" },
  { key: "movimientos", label: "Historial de Movimientos" },
];

export default function InventarioPage() {
  const [activeTab, setActiveTab] = useState("inventario");
  const [productos, setProductos] = useState([]);
  const [movimientos, setMovimientos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAjuste, setShowAjuste] = useState(false);
  const [ajustando, setAjustando] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [error, setError] = useState(null);

  const fetchProductos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get("/inventario");
      setProductos(res.data);
    } catch {
      setError("No se pudieron cargar los datos. Intenta de nuevo.");
      showToast("Error al cargar inventario.", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchMovimientos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get("/inventario/movimientos");
      setMovimientos(res.data);
    } catch {
      setError("No se pudieron cargar los datos. Intenta de nuevo.");
      showToast("Error al cargar movimientos.", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === "inventario") {
      fetchProductos();
    } else {
      fetchMovimientos();
    }
  }, [activeTab, fetchProductos, fetchMovimientos]);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleAjustar = (producto) => {
    setAjustando(producto);
    setShowAjuste(true);
  };

  const handleAjusteSubmit = async (data) => {
    setFormLoading(true);
    try {
      await api.post("/inventario/ajuste", data);
      showToast("Ajuste de stock realizado correctamente.");
      setShowAjuste(false);
      setAjustando(null);
      fetchProductos();
      fetchMovimientos();
    } catch (err) {
      const msg = err.response?.data?.error || "Error al realizar el ajuste.";
      showToast(msg, "error");
    } finally {
      setFormLoading(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <div className="page-header-left">
          <h2>Inventario</h2>
          <p>Control de stock y movimientos de productos</p>
        </div>
      </div>

      <div style={{ display: "flex", gap: "4px", marginBottom: "24px", borderBottom: "2px solid var(--gray-200)", paddingBottom: "0" }}>
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            style={{
              padding: "10px 20px",
              background: "transparent",
              border: "none",
              borderBottom: activeTab === tab.key ? "2px solid var(--blue-600)" : "2px solid transparent",
              marginBottom: "-2px",
              color: activeTab === tab.key ? "var(--blue-600)" : "var(--gray-500)",
              fontWeight: activeTab === tab.key ? 600 : 500,
              fontSize: "0.875rem",
              cursor: "pointer",
              transition: "all 0.2s ease",
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error && (
        <div style={{ padding: "16px", marginBottom: "16px", borderRadius: "8px", background: "var(--red-50)", border: "1px solid var(--red-200)", color: "var(--red-600)" }}>
          {error}
        </div>
      )}

      {activeTab === "inventario" ? (
        <InventarioTable
          productos={productos}
          onAjustar={handleAjustar}
          loading={loading}
        />
      ) : (
        <MovimientosTable
          movimientos={movimientos}
          loading={loading}
        />
      )}

      {showAjuste && ajustando && (
        <AjusteStockModal
          title="Ajustar Stock"
          onClose={() => { setShowAjuste(false); setAjustando(null); }}
        >
          <AjusteStockForm
            producto={ajustando}
            onSubmit={handleAjusteSubmit}
            onCancel={() => { setShowAjuste(false); setAjustando(null); }}
            loading={formLoading}
          />
        </AjusteStockModal>
      )}

      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.message}
        </div>
      )}
    </>
  );
}
