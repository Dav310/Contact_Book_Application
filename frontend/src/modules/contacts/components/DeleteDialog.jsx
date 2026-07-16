const DeleteDialog = ({
  open,
  onClose,
  onConfirm,
  title = 'Delete Contact',
  message = 'Are you sure you want to delete this contact? This action cannot be undone.',
  loading = false
}) => {
  if (!open) return null;

  return (
    <>
      {/* Modal Backdrop */}
      <div 
        className="modal-backdrop fade show" 
        style={{ zIndex: 1040 }} 
        onClick={onClose}
      ></div>

      {/* Modal Dialog */}
      <div 
        className="modal d-block" 
        tabIndex="-1" 
        style={{ zIndex: 1050, top: '20%' }}
        role="dialog"
      >
        <div className="modal-dialog">
          <div className="modal-content shadow">
            {/* Header */}
            <div className="modal-header">
              <h5 className="modal-title fw-bold text-danger">{title}</h5>
              <button 
                type="button" 
                className="btn-close" 
                onClick={onClose} 
                disabled={loading}
                aria-label="Close"
              ></button>
            </div>

            {/* Body */}
            <div className="modal-body">
              <p className="text-secondary mb-0">{message}</p>
            </div>

            {/* Footer */}
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                onClick={onClose}
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger btn-sm d-flex align-items-center"
                onClick={onConfirm}
                disabled={loading}
              >
                {loading && (
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                )}
                Delete
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default DeleteDialog;
