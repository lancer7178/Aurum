export default function Loading() {
  return <div className="aurum-frame" role="progressbar" aria-label="Aurum Tracker">
    <div className="aurum-skeleton" style={{ minHeight: "12rem" }} />
    <div className="aurum-grid"><div className="aurum-skeleton" /><div className="aurum-skeleton" /><div className="aurum-skeleton" /></div>
  </div>;
}
