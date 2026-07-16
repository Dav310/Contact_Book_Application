import { useState, useRef } from 'react';
import toast from 'react-hot-toast';
import contactsApi from '../api/contacts';

const UploadExcelDialog = ({ open, onClose, onUploadSuccess }) => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null); // { successCount, failureCount, errors }
  const fileInputRef = useRef(null);

  const resetState = () => {
    setFile(null);
    setLoading(false);
    setResult(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleClose = () => {
    if (loading) return;
    resetState();
    onClose();
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    const extension = selectedFile.name.split('.').pop().toLowerCase();
    if (extension !== 'xlsx' && extension !== 'xls') {
      toast.error('Invalid format. Please select an Excel file (.xlsx or .xls).');
      e.target.value = '';
      return;
    }
    setFile(selectedFile);
    setResult(null);
  };

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    try {
      const response = await contactsApi.upload(file);
      if (response.success) {
        const data = response.data;
        setResult(data);

        if (data.successCount > 0) {
          toast.success(`Successfully imported ${data.successCount} contacts!`);
        }
        if (data.failureCount > 0) {
          toast.error(`Failed to import ${data.failureCount} contacts. Check errors below.`);
        }

        if (onUploadSuccess && data.successCount > 0) {
          onUploadSuccess();
        }

        // Close directly if there are no errors
        if (data.failureCount === 0) {
          handleClose();
        }
      }
    } catch (error) {
      console.error('Upload spreadsheet error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <>
      {/* Modal Backdrop */}
      <div 
        className="modal-backdrop fade show" 
        style={{ zIndex: 1040 }} 
        onClick={handleClose}
      ></div>

      {/* Modal Dialog */}
      <div 
        className="modal d-block" 
        tabIndex="-1" 
        style={{ zIndex: 1050, top: '10%' }}
        role="dialog"
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content shadow-lg border-0 rounded-3">
            {/* Header */}
            <div className="modal-header border-bottom">
              <h5 className="modal-title fw-bold text-dark">Upload Contacts via Excel</h5>
              <button 
                type="button" 
                className="btn-close" 
                onClick={handleClose} 
                disabled={loading}
                aria-label="Close"
              ></button>
            </div>

            {/* Body */}
            <div className="modal-body p-4">
              <p className="text-secondary small mb-3">
                Select a spreadsheet to import contacts. The file must contain headers <strong>Name</strong>, <strong>Email</strong>, and <strong>Phone</strong> (first 3 columns).
              </p>

              {/* Native File Selector input */}
              <div className="mb-3">
                <input
                  type="file"
                  ref={fileInputRef}
                  id="modalExcelInput"
                  className="form-control"
                  accept=".xlsx,.xls"
                  onChange={handleFileChange}
                  disabled={loading}
                />
              </div>

              {/* File Info block */}
              {file && (
                <div className="alert alert-success d-flex justify-content-between align-items-center py-2 px-3 mb-3 small">
                  <div>
                    <strong>Selected:</strong> {file.name} ({(file.size / 1024).toFixed(1)} KB)
                  </div>
                  {!loading && !result && (
                    <button type="button" className="btn-close" onClick={resetState}></button>
                  )}
                </div>
              )}

              {/* Upload summary & failures console */}
              {result && (
                <div className="mt-3">
                  <h6 className="fw-bold mb-2">Import Summary:</h6>
                  <div className="d-flex gap-2 mb-3">
                    <span className="badge bg-success p-2">Success: {result.successCount}</span>
                    <span className="badge bg-danger p-2">Failed: {result.failureCount}</span>
                  </div>

                  {result.failureCount > 0 && result.errors && (
                    <div className="card border-danger bg-light">
                      <div className="card-header bg-danger-subtle text-danger fw-semibold small">
                        Row-by-Row Failures:
                      </div>
                      <div className="card-body p-2 overflow-auto" style={{ maxHeight: '180px' }}>
                        {result.errors.map((err, idx) => (
                          <div key={idx} className="mb-2 text-danger small">
                            <strong>Row {err.row}:</strong>
                            <ul className="mb-0 ps-3">
                              {err.errors.map((msg, mIdx) => (
                                <li key={mIdx}>{msg}</li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="modal-footer border-top bg-light p-3">
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                onClick={handleClose}
                disabled={loading}
              >
                {result && result.failureCount > 0 ? 'Close' : 'Cancel'}
              </button>
              {file && !result && (
                <button
                  type="button"
                  className="btn btn-primary btn-sm d-flex align-items-center"
                  onClick={handleUpload}
                  disabled={loading}
                >
                  {loading && (
                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  )}
                  Start Import
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default UploadExcelDialog;
