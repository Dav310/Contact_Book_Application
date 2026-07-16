import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

// Import Material UI icons and custom components
import SaveIcon from '@mui/icons-material/Save';
import EditIcon from '@mui/icons-material/Edit';
import CloseIcon from '@mui/icons-material/Close';
import Button from '@/components/common/Button';

// Validation Schema for Add/Edit Form
const contactValidationSchema = yup.object().shape({
  name: yup
    .string()
    .trim()
    .required('Name is required')
    .max(255, 'Name cannot exceed 255 characters'),
  email: yup
    .string()
    .trim()
    .required('Email is required')
    .email('Please enter a valid email address'),
  phone: yup
    .string()
    .trim()
    .required('Phone number is required')
    .min(5, 'Phone number must be at least 5 characters')
    .max(20, 'Phone number cannot exceed 20 characters'),
});

const ContactForm = ({ initialValues, onSubmit, loading = false, isEdit = false, onCancel }) => {
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(contactValidationSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
    },
  });

  // Populate values when editing
  useEffect(() => {
    if (initialValues) {
      reset(initialValues);
    } else {
      reset({ name: '', email: '', phone: '' });
    }
  }, [initialValues, reset]);

  const handleCancel = () => {
    reset({ name: '', email: '', phone: '' });
    if (onCancel) {
      onCancel();
    }
  };

  const handleFormSubmit = async (data) => {
    try {
      await onSubmit(data, setError);
      reset({ name: '', email: '', phone: '' });
    } catch (error) {
      console.error('Form onSubmit callback error:', error);
    }
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} noValidate>
      {/* Side-by-side fields grid layout */}
      <div className="row g-3">
        {/* Name Input */}
        <div className="col-md-4">
          <label htmlFor="formName" className="form-label fw-semibold text-secondary small mb-1">Full Name</label>
          <input
            type="text"
            id="formName"
            className={`form-control ${errors.name ? 'is-invalid' : ''}`}
            placeholder="Enter Name"
            disabled={loading}
            {...register('name')}
          />
          {errors.name && (
            <div className="invalid-feedback">{errors.name.message}</div>
          )}
        </div>

        {/* Email Input */}
        <div className="col-md-4">
          <label htmlFor="formEmail" className="form-label fw-semibold text-secondary small mb-1">Email Address</label>
          <input
            type="email"
            id="formEmail"
            className={`form-control ${errors.email ? 'is-invalid' : ''}`}
            placeholder="Enter Email"
            disabled={loading}
            {...register('email')}
          />
          {errors.email && (
            <div className="invalid-feedback">{errors.email.message}</div>
          )}
        </div>

        {/* Phone Input */}
        <div className="col-md-4">
          <label htmlFor="formPhone" className="form-label fw-semibold text-secondary small mb-1">Phone Number</label>
          <input
            type="text"
            id="formPhone"
            className={`form-control ${errors.phone ? 'is-invalid' : ''}`}
            placeholder="Enter Number"
            disabled={loading}
            {...register('phone')}
          />
          {errors.phone && (
            <div className="invalid-feedback">{errors.phone.message}</div>
          )}
        </div>
      </div>

      {/* Form Buttons */}
      <div className="d-flex justify-content-end gap-2 mt-3 pt-2">
        {(isEdit || onCancel) && (
          <Button
            type="button"
            onClick={handleCancel}
            disabled={loading}
            bgColor="#6c757d"
          >
            <CloseIcon fontSize="small" />
            Cancel
          </Button>
        )}
        <Button
          type="submit"
          disabled={loading}
          bgColor="#4f46e5"
        >
          {loading ? (
            <span
              className="spinner-border spinner-border-sm me-2"
              role="status"
              aria-hidden="true"
            ></span>
          ) : isEdit ? (
            <EditIcon fontSize="small" />
          ) : (
            <SaveIcon fontSize="small" />
          )}
          {isEdit ? 'Update Contact' : 'Save Contact'}
        </Button>
      </div>
    </form>
  );
};

export default ContactForm;
