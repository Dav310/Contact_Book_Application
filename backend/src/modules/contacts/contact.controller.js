import contactService from './contact.service.js';
import { successResponse, AppError } from '../../utils/response.js';

const contactController = {
  // Create contact
  async create(req, res, next) {
    try {
      const result = await contactService.createContact(req.body);
      return successResponse(res, 'Contact created successfully', result, 200);
    } catch (error) {
      next(error);
    }
  },

  // Get contact by id
  async getById(req, res, next) {
    try {
      const result = await contactService.getContactById(req.params.id);
      return successResponse(res, 'Contact retrieved successfully', result,200);
    } catch (error) {
      next(error);
    }
  },

  // Update contact
  async update(req, res, next) {
    try {
      const result = await contactService.updateContact(req.params.id, req.body);
      return successResponse(res, 'Contact updated successfully', result);
    } catch (error) {
      next(error);
    }
  },

  // Delete contact
  async delete(req, res, next) {
    try {
      const result = await contactService.deleteContact(req.params.id);
      return successResponse(res, 'Contact deleted successfully', result,200);
    } catch (error) {
      next(error);
    }
  },

  // Batch delete contacts
  async batchDelete(req, res, next) {
    try {
      const result = await contactService.batchDelete(req.body.ids);
      return successResponse(res, 'Contacts deleted successfully', result,200);
    } catch (error) {
      next(error);
    }
  },

  // List contacts
  async list(req, res, next) {
    try {
      const { search, sortBy, sortOrder, page, limit } = req.query;
      const result = await contactService.listContacts({
        search,
        sortBy,
        sortOrder,
        page,
        limit
      });
      return successResponse(res, 'Contacts retrieved successfully', result);
    } catch (error) {
      next(error);
    }
  },

  // Export contacts
  async export(req, res, next) {
    try {
      const { search, sortBy, sortOrder, columns, selectedIds } = req.query;
      
      let parsedSelectedIds = null;
      if (selectedIds) {
        parsedSelectedIds = selectedIds.split(',').map(id => parseInt(id.trim(), 10)).filter(Boolean);
      }

      let parsedColumns = null;
      if (columns) {
        parsedColumns = columns.split(',').map(col => col.trim()).filter(Boolean);
      }

      const workbook = await contactService.exportContacts({
        search,
        sortBy,
        sortOrder,
        columns: parsedColumns,
        selectedIds: parsedSelectedIds
      });

      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', 'attachment; filename=contacts.xlsx');
      
      await workbook.xlsx.write(res);
      return res.end();
    } catch (error) {
      next(error);
    }
  },

  // Import contacts
  async upload(req, res, next) {
    try {
      if (!req.file) {
        throw new AppError('Excel file is required', 400);
      }
      const result = await contactService.importContacts(req.file.buffer);
      return successResponse(res, 'Excel import completed', result);
    } catch (error) {
      next(error);
    }
  }
};

export default contactController;