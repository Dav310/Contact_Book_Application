import { useState, useEffect, useMemo, useCallback } from 'react';
import { MaterialReactTable, useMaterialReactTable } from 'material-react-table';
import dayjs from 'dayjs';
import toast from 'react-hot-toast';

import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import DeleteIcon from '@mui/icons-material/Delete';
import UploadIcon from '@mui/icons-material/Upload';
import DownloadIcon from '@mui/icons-material/Download';
import EditIcon from '@mui/icons-material/Edit';

import contactsApi from '../api/contacts';
import ContactForm from '../components/ContactForm';
import DeleteDialog from '../components/DeleteDialog';
import UploadExcelDialog from '../components/UploadExcelDialog';
import ExportExcelDialog from '../components/ExportExcelDialog';
import Button from '@/components/common/Button';

const ContactList = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isError, setIsError] = useState(false);
  const [rowCount, setRowCount] = useState(0);

  const [sorting, setSorting] = useState([]);
  const [columnFilters, setColumnFilters] = useState([]);
  const [globalFilter, setGlobalFilter] = useState('');
  const [rowSelection, setRowSelection] = useState({});
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 10,
  });

  const [customSearchText, setCustomSearchText] = useState('');
  const [editingContact, setEditingContact] = useState(null);
  const [formLoading, setFormLoading] = useState(false);

  const [activeDeleteId, setActiveDeleteId] = useState(null);
  const [isBatchDeleteOpen, setIsBatchDeleteOpen] = useState(false);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const handleSearchSubmit = (e) => {
    if (e) e.preventDefault();
    setGlobalFilter(customSearchText);
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  const handleClearSearch = () => {
    setCustomSearchText('');
    setGlobalFilter('');
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  const selectedIds = useMemo(() => {
    return Object.keys(rowSelection).map((id) => parseInt(id, 10));
  }, [rowSelection]);

  const fetchContacts = useCallback(async () => {
    setLoading(true);
    try {
      let sortBy = 'created_at';
      let sortOrder = 'DESC';
      if (sorting.length > 0) {
        const sortItem = sorting[0];
        if (sortItem.id === 'createdAt') sortBy = 'created_at';
        else if (sortItem.id === 'name') sortBy = 'name';
        else if (sortItem.id === 'email') sortBy = 'email';
        sortOrder = sortItem.desc ? 'DESC' : 'ASC';
      }

      let searchQuery = globalFilter;
      if (columnFilters.length > 0) {
        const activeColFilter = columnFilters.find((f) => f.value);
        if (activeColFilter) searchQuery = String(activeColFilter.value);
      }

      const res = await contactsApi.list({
        page: pagination.pageIndex + 1,
        limit: pagination.pageSize,
        sortBy,
        sortOrder,
        search: searchQuery,
      });

      if (res.success && res.data) {
        setData(res.data.contacts || []);
        setRowCount(res.data.pagination?.total || res.data.total || 0);
        setIsError(false);
      } else {
        setIsError(true);
      }
    } catch (err) {
      console.error('Error fetching contacts:', err);
      setIsError(true);
    } finally {
      setLoading(false);
    }
  }, [pagination.pageIndex, pagination.pageSize, sorting, columnFilters, globalFilter]);

  useEffect(() => {
    let active = true;
    if (active) {
      setTimeout(() => {
        fetchContacts();
      }, 0);
    }
    return () => {
      active = false;
    };
  }, [fetchContacts]);

  const handleFormSubmit = async (formData, setError) => {
    setFormLoading(true);
    try {
      if (editingContact) {
        const res = await contactsApi.update(editingContact.id, formData);
        if (res.success) {
          toast.success(res.message || 'Contact updated successfully');
          cancelEdit();
          await fetchContacts();
        }
      } else {
        const res = await contactsApi.create(formData);
        if (res.success) {
          toast.success(res.message || 'Contact saved successfully');
          await fetchContacts();
        }
      }
    } catch (err) {
      console.error('Form submit error:', err);
      const msg = err.response?.data?.message || '';
      if (msg.toLowerCase().includes('email')) {
        setError('email', { type: 'server', message: 'Email address already exists' });
      }
      if (msg.toLowerCase().includes('phone')) {
        setError('phone', { type: 'server', message: 'Phone number already exists' });
      }
      throw err;
    } finally {
      setFormLoading(false);
    }
  };

  const startEdit = (contact) => {
    if (contact.is_locked) {
      toast.error('This contact is locked by another process and cannot be edited.');
      return;
    }
    setEditingContact({
      id: contact.id,
      name: contact.name,
      email: contact.email,
      phone: contact.phone,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingContact(null);
  };

  const handleSingleDelete = async () => {
    if (!activeDeleteId) return;
    setActionLoading(true);
    try {
      const res = await contactsApi.delete(activeDeleteId);
      if (res.success) {
        toast.success('Contact deleted successfully');
        setActiveDeleteId(null);
        await fetchContacts();
        if (rowSelection[activeDeleteId]) {
          const newSel = { ...rowSelection };
          delete newSel[activeDeleteId];
          setRowSelection(newSel);
        }
      }
    } catch (err) {
      console.error('Error deleting contact:', err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleBatchDelete = async () => {
    if (selectedIds.length === 0) return;
    setActionLoading(true);
    try {
      const res = await contactsApi.batchDelete(selectedIds);
      if (res.success) {
        toast.success(`Deleted ${selectedIds.length} contacts successfully`);
        setRowSelection({});
        setIsBatchDeleteOpen(false);
        await fetchContacts();
      }
    } catch (err) {
      console.error('Error in batch delete:', err);
    } finally {
      setActionLoading(false);
    }
  };

  const columns = useMemo(
    () => [
      {
        accessorKey: 'name',
        header: 'Name',
        Cell: ({ row }) => (
          <div>
            <div className="fw-semibold text-primary">{row.original.name}</div>
          </div>
        ),
      },
      {
        accessorKey: 'email',
        header: 'Email',
        Cell: ({ cell }) => (
          <a href={`mailto:${cell.getValue()}`} className="text-decoration-none text-dark">
            {cell.getValue()}
          </a>
        ),
      },
      {
        accessorKey: 'phone',
        header: 'Phone',
        Cell: ({ cell }) => (
          <a href={`tel:${cell.getValue()}`} className="text-decoration-none text-dark">
            {cell.getValue()}
          </a>
        ),
      },
      {
        accessorKey: 'is_locked',
        header: 'Status',
        Cell: ({ cell }) => {
          const isLocked = cell.getValue();
          return isLocked ? (
            <span className="badge bg-warning text-dark">Locked</span>
          ) : (
            <span className="badge bg-success">Open</span>
          );
        },
      },
      {
        accessorKey: 'created_at',
        id: 'createdAt',
        header: 'Created At',
        Cell: ({ cell }) => (
          <span className="text-secondary small">
            {cell.getValue() ? dayjs(cell.getValue()).format('MMM D, YYYY') : '-'}
          </span>
        ),
      },
    ],
    []
  );

  const table = useMaterialReactTable({
    columns,
    data,
    rowCount,
    getRowId: (row) => row.id,
    manualFiltering: true,
    manualPagination: true,
    manualSorting: true,
    enableRowSelection: true,
    enableStickyHeader: true,
    enableColumnFilters: false,
    enableGlobalFilter: false,
    enableRowActions: true,
    enableTopToolbar: false,
    enableBottomToolbar: true,
    positionActionsColumn: 'last',
    muiTablePaperProps: {
      elevation: 0,
      style: { border: '1px solid #dee2e6', borderRadius: '8px' },
    },
    muiTableHeadCellProps: {
      style: {
        fontWeight: '600',
        backgroundColor: '#f8f9fa',
        color: '#495057',
        borderBottom: '2px solid #dee2e6',
      },
    },
    muiTableBodyCellProps: {
      style: {
        padding: '10px 15px',
        borderBottom: '1px solid #dee2e6',
      },
    },
    localization: {
      rowsPerPage: 'Rows:',
    },
    muiPaginationProps: {
      rowsPerPageOptions: [5, 10, 20, 50],
      showFirstButton: false,
      showLastButton: false,
      sx: {
        minHeight: '40px',
        '.MuiToolbar-root': {
          minHeight: '40px',
          paddingLeft: '8px',
          paddingRight: '8px',
        },
        '.MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows': {
          fontSize: '0.85rem',
          margin: 0,
          color: '#6c757d',
        },
        '.MuiTablePagination-select': {
          fontSize: '0.85rem',
          paddingRight: '18px !important',
          paddingLeft: '4px !important',
        },
        '.MuiIconButton-root': {
          padding: '2px',
        },
        '.MuiTablePagination-spacer': {
          display: 'none',
        },
      },
    },
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    onPaginationChange: setPagination,
    onRowSelectionChange: setRowSelection,
    onSortingChange: setSorting,
    state: {
      columnFilters,
      globalFilter,
      isLoading: loading,
      pagination,
      rowSelection,
      sorting,
      showAlertBanner: isError,
    },
    renderRowActions: ({ row }) => (
      <div className="d-flex gap-2">
        <button
          type="button"
          className="btn btn-outline-primary btn-sm d-flex align-items-center justify-content-center"
          style={{ width: '30px', height: '30px', padding: 0 }}
          onClick={() => startEdit(row.original)}
          disabled={!!row.original.is_locked}
          title="Edit"
        >
          <EditIcon style={{ fontSize: '1rem' }} />
        </button>
        <button
          type="button"
          className="btn btn-outline-danger btn-sm d-flex align-items-center justify-content-center"
          style={{ width: '30px', height: '30px', padding: 0 }}
          onClick={() => setActiveDeleteId(row.original.id)}
          disabled={!!row.original.is_locked}
          title="Delete"
        >
          <DeleteIcon style={{ fontSize: '1rem' }} />
        </button>
      </div>
    ),
  });

  return (
    <div className="container py-4">
      <header className="mb-4 pb-2 border-bottom">
        <h1 className="h3 text-primary fw-bold">Contact Book Application</h1>
      </header>

      <div className="row mb-4">
        <div className="col-12">
          <div className="card shadow-sm border border-light">
            <div className="card-header bg-primary text-white py-3">
              <h5 className="mb-0 fw-semibold">{editingContact ? 'Edit Contact Info' : 'Add New Contact'}</h5>
            </div>
            <div className="card-body p-4">
              <ContactForm
                initialValues={editingContact}
                onSubmit={handleFormSubmit}
                loading={formLoading}
                isEdit={!!editingContact}
                onCancel={cancelEdit}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="row">
        <div className="col-12">
          <div className="card shadow-sm border border-light p-4">

            <div className="row g-3 align-items-center mb-4 pb-3 border-bottom">
              <div className="col-md-7 col-sm-6">
                <form onSubmit={handleSearchSubmit} className="d-flex gap-2">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Search name, email, or phone..."
                    value={customSearchText}
                    onChange={(e) => setCustomSearchText(e.target.value)}
                  />
                  <Button type="submit" bgColor="#4f46e5">
                    <SearchIcon fontSize="small" />
                    Search
                  </Button>
                  {customSearchText && (
                    <Button type="button" bgColor="#6c757d" onClick={handleClearSearch}>
                      <ClearIcon fontSize="small" />
                      Clear
                    </Button>
                  )}
                </form>
              </div>

              <div className="col-md-5 col-sm-6 text-end">
                <div className="d-flex gap-2 justify-content-end align-items-center flex-wrap">
                  {selectedIds.length > 0 && (
                    <Button
                      type="button"
                      bgColor="#ef4444"
                      onClick={() => setIsBatchDeleteOpen(true)}
                    >
                      <DeleteIcon fontSize="small" />
                      Delete Selected ({selectedIds.length})
                    </Button>
                  )}
                  <button
                    type="button"
                    className="btn btn-outline-secondary btn-sm"
                    style={{ display: 'none' }}
                  ></button>
                  <Button
                    type="button"
                    bgColor="#10b981"
                    onClick={() => setIsUploadOpen(true)}
                  >
                    <UploadIcon fontSize="small" />
                    Import
                  </Button>
                  <Button
                    type="button"
                    bgColor="#06b6d4"
                    onClick={() => setIsExportOpen(true)}
                  >
                    <DownloadIcon fontSize="small" />
                    Export
                  </Button>
                </div>
              </div>
            </div>

            <div className="border rounded">
              <MaterialReactTable table={table} />
            </div>

          </div>
        </div>
      </div>

      <DeleteDialog
        open={!!activeDeleteId}
        loading={actionLoading}
        onClose={() => setActiveDeleteId(null)}
        onConfirm={handleSingleDelete}
      />

      <DeleteDialog
        open={isBatchDeleteOpen}
        loading={actionLoading}
        title={`Delete ${selectedIds.length} Contacts`}
        message={`Are you sure you want to delete these ${selectedIds.length} selected contacts? This action cannot be undone.`}
        onClose={() => setIsBatchDeleteOpen(false)}
        onConfirm={handleBatchDelete}
      />

      <UploadExcelDialog
        open={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onUploadSuccess={fetchContacts}
      />

      <ExportExcelDialog
        open={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        selectedIds={selectedIds}
        currentSearch={globalFilter}
        currentSort={
          sorting.length > 0
            ? {
              sortBy: sorting[0].id === 'createdAt' ? 'created_at' : sorting[0].id,
              sortOrder: sorting[0].desc ? 'DESC' : 'ASC',
            }
            : null
        }
      />
    </div>
  );
};

export default ContactList;
