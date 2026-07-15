import { useState, useCallback } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/common/Sidebar";
import Navbar from "../components/common/Navbar";
import ErrorBoundary from "../components/common/ErrorBoundary";

export default function MainLayout({ title }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = useCallback(() => {
    setSidebarOpen((prev) => !prev);
  }, []);

  const closeSidebar = useCallback(() => {
    setSidebarOpen(false);
  }, []);

  return (
    <div className="app-layout">
      <div
        className={`sidebar-overlay ${sidebarOpen ? "open" : ""}`}
        onClick={closeSidebar}
        aria-hidden="true"
      />
      <Sidebar isOpen={sidebarOpen} onClose={closeSidebar} />
      <div className="app-main">
        <Navbar title={title} onToggleSidebar={toggleSidebar} />
        <main id="main-content" className="app-page" role="main">
          <ErrorBoundary>
            <Outlet />
          </ErrorBoundary>
        </main>
        <footer className="app-footer" role="contentinfo">
          <strong>ControlPack</strong> v2.0 &mdash; Sistema de Gestion de Produccion
        </footer>
      </div>
    </div>
  );
}
