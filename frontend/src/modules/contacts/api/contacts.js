import axiosInstance from '@/services/axios';

export const list = async (params) => {
  try {
    const response = await axiosInstance.get('/contacts', { params });
    return response;
  } catch (error) {
    console.error('API Error in list:', error);
    throw error;
  }
};

export const getById = async (id) => {
  try {
    const response = await axiosInstance.get(`/contacts/${id}`);
    return response;
  } catch (error) {
    console.error('API Error in getById:', error);
    throw error;
  }
};

export const create = async (data) => {
  try {
    const response = await axiosInstance.post('/contacts', data);
    return response;
  } catch (error) {
    console.error('API Error in create:', error);
    throw error;
  }
};

export const update = async (id, data) => {
  try {
    const response = await axiosInstance.put(`/contacts/${id}`, data);
    return response;
  } catch (error) {
    console.error('API Error in update:', error);
    throw error;
  }
};

export const deleteContact = async (id) => {
  try {
    const response = await axiosInstance.delete(`/contacts/${id}`);
    return response;
  } catch (error) {
    console.error('API Error in deleteContact:', error);
    throw error;
  }
};

export const batchDelete = async (ids) => {
  try {
    const response = await axiosInstance.delete('/contacts', { data: { ids } });
    return response;
  } catch (error) {
    console.error('API Error in batchDelete:', error);
    throw error;
  }
};

export const upload = async (file) => {
  try {
    const formData = new FormData();
    formData.append('file', file);
    const response = await axiosInstance.post('/contacts/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response;
  } catch (error) {
    console.error('API Error in upload:', error);
    throw error;
  }
};

export const exportContacts = async (params) => {
  try {
    const response = await axiosInstance.get('/contacts/export', {
      params,
      responseType: 'blob',
    });
    return response;
  } catch (error) {
    console.error('API Error in exportContacts:', error);
    throw error;
  }
};

const contactsApi = {
  list,
  getById,
  create,
  update,
  delete: deleteContact,
  batchDelete,
  upload,
  export: exportContacts,
};

export default contactsApi;
