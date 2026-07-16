import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ContactForm from '../components/ContactForm';
import contactsApi from '../api/contacts';
import toast from 'react-hot-toast';
import Button from '@/components/common/Button';

const EditContact = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [initialValues, setInitialValues] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [errorState, setErrorState] = useState(false);

  const fetchDetails = useCallback(async () => {
    setLoadingDetails(true);
    try {
      const response = await contactsApi.getById(id);
      if (response.success && response.data) {
        const contact = response.data;
        if (contact.is_locked) {
          toast.error('This contact is currently locked by another process and cannot be edited.');
          navigate('/contacts');
          return;
        }
        setInitialValues({
          name: contact.name,
          email: contact.email,
          phone: contact.phone,
        });
        setErrorState(false);
      } else {
        setErrorState(true);
        toast.error('Failed to retrieve contact details.');
      }
    } catch (error) {
      console.error('Error fetching contact details:', error);
      setErrorState(true);
    } finally {
      setLoadingDetails(false);
    }
  }, [id, navigate]);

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

  const handleSubmit = async (formData, setError) => {
    setUpdating(true);
    try {
      const response = await contactsApi.update(id, formData);
      if (response.success) {
        toast.success(response.message || 'Contact updated successfully!');
        navigate('/contacts');
      } else {
        toast.error(response.message || 'Failed to update contact');
      }
    } catch (error) {
      console.error('Error updating contact:', error);
      const serverMessage = error.response?.data?.message || '';
      if (serverMessage.toLowerCase().includes('email')) {
        setError('email', { type: 'server', message: 'Email address already exists' });
      }
      if (serverMessage.toLowerCase().includes('phone')) {
        setError('phone', { type: 'server', message: 'Phone number already exists' });
      }
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="container py-4">
      <div className="card shadow-sm border mb-4">
        <div className="card-body p-4">
          <h2 className="h4 text-primary fw-bold mb-1">Edit Contact Info</h2>
        </div>
      </div>

      <div className="card shadow-sm border">
        <div className="card-body p-4">
          {loadingDetails ? (
            <div className="d-flex align-items-center justify-content-center py-5 flex-column">
              <div className="spinner-border text-primary mb-2" role="status"></div>
              <span className="text-secondary small">Retrieving contact data...</span>
            </div>
          ) : errorState ? (
            <div className="d-flex align-items-center justify-content-center py-5 flex-column gap-3">
              <span className="text-danger fw-bold">Failed to load contact. It may have been deleted.</span>
              <Button
                bgColor="#6c757d"
                onClick={() => navigate('/contacts')}
              >
                <ArrowBackIcon fontSize="small" className="me-1" />
                Back to Contacts
              </Button>
            </div>
          ) : (
            <ContactForm
              initialValues={initialValues}
              onSubmit={handleSubmit}
              loading={updating}
              isEdit={true}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default EditContact;
