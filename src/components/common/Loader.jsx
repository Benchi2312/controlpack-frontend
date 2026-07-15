export default function Loader({ inline = false }) {
  return (
    <div className={inline ? "loader-inline" : "loader-page"}>
      <div className="loader-spinner" />
    </div>
  );
}
