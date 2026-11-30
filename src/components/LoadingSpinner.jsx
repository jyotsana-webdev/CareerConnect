const LoadingSpinner = ({ fullPage = false, size = 'md', text = 'Loading...' }) => {
  const spinner = (
    <div className="d-flex flex-column align-items-center justify-content-center gap-3">
      <div
        className={`spinner-border text-primary ${size === 'sm' ? 'spinner-border-sm' : ''}`}
        role="status"
        style={size === 'lg' ? { width: '3rem', height: '3rem' } : {}}
      >
        <span className="visually-hidden">Loading...</span>
      </div>
      {text && <p className="text-muted mb-0">{text}</p>}
    </div>
  );

  if (fullPage) {
    return (
      <div
        className="d-flex align-items-center justify-content-center"
        style={{ minHeight: '100vh' }}
      >
        {spinner}
      </div>
    );
  }

  return (
    <div className="d-flex align-items-center justify-content-center py-5">
      {spinner}
    </div>
  );
};

export default LoadingSpinner;
