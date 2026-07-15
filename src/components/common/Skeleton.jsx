export function TableSkeleton({ columns = 5, rows = 5 }) {
  return (
    <div className="table-container">
      <table className="table">
        <thead>
          <tr>
            {Array.from({ length: columns }).map((_, i) => (
              <th key={i}><div className="skeleton" style={{ height: 12, width: "60%", borderRadius: 4 }} /></th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }).map((_, r) => (
            <tr key={r}>
              {Array.from({ length: columns }).map((_, c) => (
                <td key={c}>
                  <div
                    className="skeleton"
                    style={{
                      height: 14,
                      width: c === columns - 1 ? "70%" : `${50 + Math.random() * 30}%`,
                      borderRadius: 4,
                    }}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function KpiSkeleton({ count = 5 }) {
  return (
    <div className="kpi-grid">
      {Array.from({ length: count }).map((_, i) => (
        <div className="skeleton-kpi" key={i}>
          <div className="skeleton-kpi-icon skeleton" />
          <div className="skeleton-kpi-info">
            <div className="skeleton-kpi-value skeleton" />
            <div className="skeleton-kpi-label skeleton" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function KpiCardSkeleton() {
  return (
    <div className="skeleton-kpi-card">
      <div className="skeleton-kpi-icon skeleton" />
      <div className="skeleton-kpi-info">
        <div className="skeleton-kpi-value skeleton" />
        <div className="skeleton-kpi-label skeleton" />
      </div>
    </div>
  );
}

export function ChartSkeleton({ count = 2 }) {
  return (
    <div className="report-charts-grid">
      {Array.from({ length: count }).map((_, i) => (
        <div className="skeleton-chart" key={i}>
          <div className="skeleton skeleton-chart-inner" />
        </div>
      ))}
    </div>
  );
}

export function SectionSkeleton({ rows = 4, cols = 4 }) {
  return (
    <div className="skeleton-section">
      <div className="skeleton-section-header">
        <div className="skeleton-section-title skeleton" />
        <div className="skeleton-section-link skeleton" />
      </div>
      <div>
        {Array.from({ length: rows }).map((_, r) => (
          <div className="skeleton-row" key={r}>
            {Array.from({ length: cols }).map((_, c) => (
              <div
                key={c}
                className={`skeleton-cell skeleton ${c === 0 ? "wide" : c === cols - 1 ? "action" : ""}`}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function FadeIn({ children }) {
  return <div className="fade-in">{children}</div>;
}
