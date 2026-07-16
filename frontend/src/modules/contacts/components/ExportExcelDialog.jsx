import { useState, useEffect } from 'react';
import { saveAs } from 'file-saver';
import toast from 'react-hot-toast';
import contactsApi from '../api/contacts';

const EXPORT_COLUMNS = [
  { id: 'id', label: 'ID' },
  { id: 'name', label: 'Name' },
  { id: 'email', label: 'Email' },
  { id: 'phone', label: 'Phone' },
  { id: 'is_locked', label: 'Is Locked' },
  { id: 'locked_by', label: 'Locked By' },
  { id: 'locked_at', label: 'Locked At' },
  { id: 'created_at', label: 'Created At' },
  { id: 'updated_at', label: 'Updated At' },
];

const DEFAULT_COLUMNS = ['id', 'name', 'email', 'phone', 'created_at', 'updated_at'];

const ExportExcelDialog = ({ open, onClose, selectedIds = [], currentSearch = '', currentSort = null }) => {
  const [exportMode, setExportMode] = useState('all'); // all or selected
  const [selectedColumns, setSelectedColumns] = useState(DEFAULT_COLUMNS);
  const [loading, setLoading] = useState(false);

  // Sync mode if selected rows count changes
  useEffect(() => {
    let active = true;
    if (active) {
      setTimeout(() => {
        if (selectedIds.length > 0) {
          setExportMode('selected');
        } else {
          setExportMode('all');
        }
      }, 0);
    }
    return () => {
      active = false;
    };
  }, [selectedIds, open]);

  if (!open) return null;

  const handleColumnToggle = (columnId) => {
    setSelectedColumns((prev) =>
      prev.includes(columnId)
        ? prev.filter((col) => col !== columnId)
        : [...prev, columnId]
    );
  };

  const handleSelectAllColumns = () => {
    setSelectedColumns(EXPORT_COLUMNS.map((c) => c.id));
  };

  const handleResetColumns = () => {
    setSelectedColumns(DEFAULT_COLUMNS);
  };

  const handleExport = async () => {
    if (selectedColumns.length === 0) {
      toast.error('Please select at least one column to export.');
      return;
    }

    setLoading(true);
    try {
      const params = {
        columns: selectedColumns.join(','),
      };

      if (exportMode === 'selected' && selectedIds.length > 0) {
        params.selectedIds = selectedIds.join(',');
      } else {
        if (currentSearch) params.search = currentSearch;
        if (currentSort) {
          params.sortBy = currentSort.sortBy;
          params.sortOrder = currentSort.sortOrder;
        }
      }

      // API call returning a binary spreadsheet blob
      const blob = await contactsApi.export(params);
      saveAs(blob, 'contacts.xlsx');
      toast.success('Contacts exported successfully!');
      onClose();
    } catch (error) {
      console.error('Export excel error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Bootstrap styled backdrop backdrop */}
      <div 
        className="modal-backdrop fade show" 
        style={{ zIndex: 1040 }} 
        onClick={onClose}
      ></div>

      {/* Bootstrap responsive modal container */}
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
              <h5 className="modal-title fw-bold text-dark">Export Contacts to Excel</h5>
              <button 
                type="button" 
                className="btn-close" 
                onClick={onClose} 
                disabled={loading}
                aria-label="Close"
              ></button>
            </div>

            {/* Body */}
            <div className="modal-body p-4">
              {/* Row Scope Options */}
              <div className="mb-4">
                <label className="form-label fw-bold text-secondary text-uppercase small mb-2 d-block">
                  Select Row Scope
                </label>
                <div className="d-flex gap-4">
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="radio"
                      name="exportScope"
                      id="exportScopeAll"
                      value="all"
                      checked={exportMode === 'all'}
                      onChange={() => setExportMode('all')}
                      disabled={loading}
                    />
                    <label className="form-check-label fw-medium" htmlFor="exportScopeAll">
                      All Contacts
                    </label>
                  </div>
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="radio"
                      name="exportScope"
                      id="exportScopeSelected"
                      value="selected"
                      checked={exportMode === 'selected'}
                      onChange={() => setExportMode('selected')}
                      disabled={loading || selectedIds.length === 0}
                    />
                    <label className="form-check-label fw-medium" htmlFor="exportScopeSelected">
                      Selected Contacts ({selectedIds.length})
                    </label>
                  </div>
                </div>
              </div>

              <hr className="my-3 text-muted" />

              {/* Columns Selector options */}
              <div>
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <label className="form-label fw-bold text-secondary text-uppercase small mb-0">
                    Columns to Export
                  </label>
                  <div className="btn-group btn-group-sm">
                    <button type="button" className="btn btn-link p-0 text-decoration-none text-primary me-2" onClick={handleSelectAllColumns} disabled={loading}>
                      Select All
                    </button>
                    <button type="button" className="btn btn-link p-0 text-decoration-none text-secondary" onClick={handleResetColumns} disabled={loading}>
                      Reset
                    </button>
                  </div>
                </div>

                <div className="row g-2">
                  {EXPORT_COLUMNS.map((column) => (
                    <div key={column.id} className="col-6 col-sm-4">
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id={`export-col-${column.id}`}
                          checked={selectedColumns.includes(column.id)}
                          onChange={() => handleColumnToggle(column.id)}
                          disabled={loading}
                        />
                        <label className="form-check-label small" htmlFor={`export-col-${column.id}`}>
                          {column.label}
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="modal-footer border-top bg-light p-3">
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
                className="btn btn-primary btn-sm d-flex align-items-center"
                onClick={handleExport}
                disabled={loading}
              >
                {loading && (
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                )}
                Export
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ExportExcelDialog;
