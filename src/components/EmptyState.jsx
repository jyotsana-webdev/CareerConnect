const EmptyState = ({ icon = 'bi-inbox', title = 'Nothing here yet', message = '', action = null }) => (
  <div className="text-center py-5">
    <div className="mb-4">
      <i className={`bi ${icon} text-muted`} style={{ fontSize: '4rem' }}></i>
    </div>
    <h5 className="fw-bold text-dark">{title}</h5>
    {message && <p className="text-muted">{message}</p>}
    {action && <div className="mt-3">{action}</div>}
  </div>
);

export default EmptyState;
