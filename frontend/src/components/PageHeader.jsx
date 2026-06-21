export default function PageHeader({ title, subtitle, actions, hero = false }) {
  return (
    <div className={`d-flex flex-wrap align-items-center justify-content-between mb-3 gap-2 ${hero ? 'mt-hero' : ''}`}>
      <div>
        <h4 className="mb-0 fw-bold" style={{ letterSpacing: '-0.02em' }}>{title}</h4>
        {subtitle && <small className="text-muted">{subtitle}</small>}
      </div>
      {actions && <div className="d-flex gap-2">{actions}</div>}
    </div>
  );
}
