import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ContactForm from '../components/ContactForm';
import contactsApi from '../api/contacts';
import toast from 'react-hot-toast';

const AddContact = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (formData, setError) => {
    setLoading(true);
    try {
      const response = await contactsApi.create(formData);
      if (response.success) {
        toast.success(response.message || 'Contact created successfully!');
        navigate('/contacts');
      } else {
        toast.error(response.message || 'Failed to create contact');
      }
    } catch (error) {
      console.error('Error creating contact:', error);
      const serverMessage = error.response?.data?.message || '';
      if (serverMessage.toLowerCase().includes('email')) {
        setError('email', { type: 'server', message: 'Email address already exists' });
      }
      if (serverMessage.toLowerCase().includes('phone')) {
        setError('phone', { type: 'server', message: 'Phone number already exists' });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-4">
      <div className="card shadow-sm border mb-4">
        <div className="card-body p-4">
          <h2 className="h4 text-primary fw-bold mb-1">Add New Contact</h2>
          <p className="text-secondary mb-0">
            Provide Name, Email, and Phone number details to register a new contact.
          </p>
        </div>
      </div>

      <div className="card shadow-sm border">
        <div className="card-body p-4">
          <ContactForm onSubmit={handleSubmit} loading={loading} isEdit={false} />
        </div>
      </div>
    </div>
  );
};

export default AddContact;
