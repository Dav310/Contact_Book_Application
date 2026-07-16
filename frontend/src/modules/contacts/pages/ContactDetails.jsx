import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import LockIcon from '@mui/icons-material/Lock';
import LockOpenIcon from '@mui/icons-material/LockOpen';
import CalendarIcon from '@mui/icons-material/CalendarToday';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import dayjs from 'dayjs';
import contactsApi from '../api/contacts';
import DeleteDialog from '../components/DeleteDialog';
import toast from 'react-hot-toast';
import Button from '@/components/common/Button';

const ContactDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [contact, setContact] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorState, setErrorState] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchDetails = useCallback(async () => {
    setLoading(true);
    try {
      const response = await contactsApi.getById(id);
      if (response.success && response.data) {
        setContact(response.data);
        setErrorState(false);
      } else {
        setErrorState(true);
        toast.error('Failed to load contact profile.');
      }
    } catch (error) {
      console.error('Error fetching contact details:', error);
      setErrorState(true);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    let active = true;
    if (active) {
      setTimeout(() => {
        fetchDetails();
      }, 0);
    }
    return () => {
      active = false;
    };
  }, [fetchDetails]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const res = await contactsApi.delete(id);
      if (res.success) {
        toast.success('Contact deleted successfully');
        setDeleteOpen(false);
        navigate('/contacts');
      }
    } catch (error) {
      console.error(error);
    } finally {
      setDeleting(false);
    }
  };

  const getAvatarGradient = (name) => {
    const char = name ? name.charAt(0).toUpperCase() : 'C';
    const code = char.charCodeAt(0);
    const colors = [
      'linear-gradient(135deg, #6366f1 0%, #a5b4fc 100%)',
      'linear-gradient(135deg, #06b6d4 0%, #67e8f9 100%)',
      'linear-gradient(135deg, #3b82f6 0%, #93c5fd 100%)',
      'linear-gradient(135deg, #8b5cf6 0%, #c4b5fd 100%)',
      'linear-gradient(135deg, #ec4899 0%, #fbcfe8 100%)',
      'linear-gradient(135deg, #f97316 0%, #ffedd5 100%)',
    ];
    return colors[code % colors.length];
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary mb-2" role="status"></div>
        <div className="text-secondary small">Retrieving contact profile...</div>
      </div>
    );
  }

  if (errorState || !contact) {
    return (
      <div className="container py-5 text-center">
        <span className="text-danger fw-bold d-block mb-3">Contact profile not found or has been deleted.</span>
        <Button
          bgColor="#6c757d"
          onClick={() => navigate('/contacts')}
        >
          <ArrowBackIcon fontSize="small" className="me-1" />
          Back to Directory
        </Button>
      </div>
    );
  }

  return (
    <div className="container py-4">
      {/* Back Button navigation */}
      <div className="mb-3">
        <button
          className="btn btn-link text-secondary text-decoration-none p-0 d-inline-flex align-items-center gap-1 small fw-medium"
          onClick={() => navigate('/contacts')}
        >
          <ArrowBackIcon fontSize="small" />
          Back to Directory
        </button>
      </div>

      {/* Main Details Card */}
      <div className="card shadow-sm border">
        <div className="card-body p-4">
          {/* Header section */}
          <div className="d-flex flex-column flex-sm-row justify-content-between align-items-center align-items-sm-start gap-3 mb-4">
            
            <div className="d-flex flex-column flex-sm-row align-items-center text-center text-sm-start gap-3">
              {/* Initials Circle */}
              <div 
                className="d-flex align-items-center justify-content-center text-white fw-bold rounded-circle shadow"
                style={{
                  background: getAvatarGradient(contact.name),
                  width: '90px',
                  height: '90px',
                  fontSize: '2.5rem',
                }}
              >
                {contact.name ? contact.name.charAt(0).toUpperCase() : 'C'}
              </div>

              <div>
                <h2 className="h3 fw-bold text-dark mb-2">{contact.name}</h2>
                <div className="d-flex gap-2 justify-content-center justify-content-sm-start flex-wrap">
                  <span className={`badge ${contact.is_locked ? 'bg-warning text-dark' : 'bg-success'} d-inline-flex align-items-center gap-1`}>
                    {contact.is_locked ? <LockIcon fontSize="small" style={{ fontSize: '1rem' }} /> : <LockOpenIcon fontSize="small" style={{ fontSize: '1rem' }} />}
                    {contact.is_locked ? 'Locked Profile' : 'Open / Editable'}
                  </span>
                  <span className="badge bg-light border text-secondary">
                    Contact ID: #{contact.id}
                  </span>
                </div>
              </div>
            </div>

            {/* Actions toolbar */}
            <div className="d-flex gap-2">
              <Button
                bgColor="#4f46e5"
                onClick={() => navigate(`/contacts/${id}/edit`)}
                disabled={!!contact.is_locked}
              >
                <EditIcon fontSize="small" />
                Edit
              </Button>
              <Button
                bgColor="#ef4444"
                onClick={() => setDeleteOpen(true)}
                disabled={!!contact.is_locked}
              >
                <DeleteIcon fontSize="small" />
                Delete
              </Button>
            </div>
          </div>

          <hr className="my-4" />

          {/* Details fields */}
          <div className="row g-4">
            <div className="col-sm-6">
              <div className="text-secondary small mb-1 d-flex align-items-center gap-1">
                <EmailIcon fontSize="small" style={{ fontSize: '1rem' }} />
                Email Address
              </div>
              <a href={`mailto:${contact.email}`} className="text-decoration-none fw-semibold text-primary">
                {contact.email}
              </a>
            </div>

            <div className="col-sm-6">
              <div className="text-secondary small mb-1 d-flex align-items-center gap-1">
                <PhoneIcon fontSize="small" style={{ fontSize: '1rem' }} />
                Phone Number
              </div>
              <a href={`tel:${contact.phone}`} className="text-decoration-none fw-semibold text-primary">
                {contact.phone}
              </a>
            </div>

            <div className="col-sm-6">
              <div className="text-secondary small mb-1 d-flex align-items-center gap-1">
                <CalendarIcon fontSize="small" style={{ fontSize: '1rem' }} />
                Created Date
              </div>
              <div className="fw-semibold text-dark">
                {contact.created_at ? dayjs(contact.created_at).format('MMMM D, YYYY h:mm A') : '-'}
              </div>
            </div>

            <div className="col-sm-6">
              <div className="text-secondary small mb-1 d-flex align-items-center gap-1">
                <CalendarIcon fontSize="small" style={{ fontSize: '1rem' }} />
                Last Updated
              </div>
              <div className="fw-semibold text-dark">
                {contact.updated_at ? dayjs(contact.updated_at).format('MMMM D, YYYY h:mm A') : '-'}
              </div>
            </div>
          </div>

          {/* Locked info panel */}
          {!!contact.is_locked && (
            <div className="mt-4 p-3 rounded bg-warning-subtle border border-warning text-warning-emphasis">
              <div className="fw-bold mb-2 d-flex align-items-center gap-1">
                <LockIcon fontSize="small" /> Locking Process Details
              </div>
              <p className="small mb-2">
                This contact has been locked to prevent race conditions during updates.
              </p>
              <div className="row g-2 small border-top pt-2">
                <div className="col-sm-6">
                  <strong>Locked By:</strong> {contact.locked_by || 'Unknown Process'}
                </div>
                <div className="col-sm-6">
                  <strong>Locked At:</strong> {contact.locked_at ? dayjs(contact.locked_at).format('YYYY-MM-DD HH:mm:ss') : '-'}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <DeleteDialog
        open={deleteOpen}
        loading={deleting}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        title="Delete Contact Profile"
        message={`Are you sure you want to delete ${contact.name}'s profile? This will permanently remove them from the contact directory.`}
      />
    </div>
  );
};

export default ContactDetails;
