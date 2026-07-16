import contactRepository from './contact.repository.js';
import { AppError } from '../../utils/response.js';
import ExcelJS from 'exceljs';

const contactService = {
  // Create contact
  async createContact({ name, email, phone }) {
    const existingEmail = await contactRepository.findByEmail(email);
    if (existingEmail) {
      throw new AppError('Email already exists', 400);
    }

    const existingPhone = await contactRepository.findByPhone(phone);
    if (existingPhone) {
      throw new AppError('Phone already exists', 400);
    }

    const id = await contactRepository.create(name, email, phone);
    return this.getContactById(id);
  },

  // Find contact by id
  async getContactById(id) {
    const contact = await contactRepository.findById(id);
    if (!contact) {
      throw new AppError('Contact not found', 400);
    }
    return contact;
  },

  // Update contact
  async updateContact(id, { name, email, phone }) {
    const contact = await contactRepository.findById(id);
    if (!contact) {
      throw new AppError('Contact not found', 400);
    }

    const lockId = `lock-req-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    
    if (contact.is_locked) {
      throw new AppError('Contact is currently locked by another process', 400);
    }

    const locked = await contactRepository.tryLock(id, lockId);
    if (!locked) {
      throw new AppError('Contact is currently locked by another process', 400);
    }

    try {
      const duplicate = await contactRepository.checkDuplicateForUpdate(email, phone, id);
      if (duplicate) {
        if (duplicate.email === email) {
          throw new AppError('Email already exists', 400);
        }
        if (duplicate.phone === phone) {
          throw new AppError('Phone already exists', 400);
        }
      }

      await contactRepository.update(id, name, email, phone);
    } finally {
      await contactRepository.unlock(id);
    }
    return await contactRepository.findById(id);
  },

  // Delete contact
  async deleteContact(id) {
    const contact = await contactRepository.findById(id);
    if (!contact) {
      throw new AppError('Contact not found', 400);
    }
    await contactRepository.delete(id);
    return { id };
  },

  // Batch delete contacts
  async batchDelete(ids) {
    if (!ids || ids.length === 0) {
      throw new AppError('No contact IDs provided for deletion', 400);
    }
    const affected = await contactRepository.batchDelete(ids);
    return { deletedCount: affected };
  },

  // List contacts
  async listContacts({ search, sortBy, sortOrder, page, limit }) {
    const limitNum = limit ? parseInt(limit, 10) : null;
    const pageNum = page ? parseInt(page, 10) : null;
    const offset = pageNum && limitNum ? (pageNum - 1) * limitNum : null;

    const { contacts, total } = await contactRepository.list({
      search,
      sortBy,
      sortOrder,
      limit: limitNum,
      offset
    });

    const result = { contacts };
    if (limitNum && pageNum) {
      result.pagination = {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum)
      };
    } else {
      result.total = total;
    }
    return result;
  },

  // Export contacts
  async exportContacts({ search, sortBy, sortOrder, columns, selectedIds }) {
    let contacts = [];

    if (selectedIds && Array.isArray(selectedIds) && selectedIds.length > 0) {
      contacts = await contactRepository.findByIds(selectedIds);
    } else {
      const result = await contactRepository.list({
        search,
        sortBy,
        sortOrder,
        limit: 1000000,
        offset: 0
      });
      contacts = result.contacts;
    }

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Contacts');

    const columnMapping = {
      id: { header: 'ID', key: 'id', width: 10 },
      name: { header: 'Name', key: 'name', width: 25 },
      email: { header: 'Email', key: 'email', width: 30 },
      phone: { header: 'Phone', key: 'phone', width: 20 },
      is_locked: { header: 'Is Locked', key: 'is_locked', width: 12 },
      locked_by: { header: 'Locked By', key: 'locked_by', width: 20 },
      locked_at: { header: 'Locked At', key: 'locked_at', width: 20 },
      created_at: { header: 'Created At', key: 'created_at', width: 20 },
      updated_at: { header: 'Updated At', key: 'updated_at', width: 20 }
    };

    let exportColumns = ['id', 'name', 'email', 'phone', 'created_at', 'updated_at'];
    if (columns && Array.isArray(columns) && columns.length > 0) {
      exportColumns = columns.filter(col => columnMapping[col]);
    }

    worksheet.columns = exportColumns.map(col => columnMapping[col]);

    const headerRow = worksheet.getRow(1);
    headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    headerRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF4F46E5' }
    };
    headerRow.alignment = { vertical: 'middle', horizontal: 'left' };

    contacts.forEach(contact => {
      worksheet.addRow({
        ...contact,
        is_locked: contact.is_locked ? 'Yes' : 'No',
        created_at: contact.created_at ? new Date(contact.created_at).toLocaleString() : '',
        updated_at: contact.updated_at ? new Date(contact.updated_at).toLocaleString() : '',
        locked_at: contact.locked_at ? new Date(contact.locked_at).toLocaleString() : ''
      });
    });

    return workbook;
  },

  // Import contacts
  async importContacts(fileBuffer) {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(fileBuffer);
    const worksheet = workbook.worksheets[0];

    if (!worksheet) {
      throw new AppError('The uploaded file does not contain any worksheets', 400);
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    const dbContacts = await contactRepository.getAllEmailsAndPhones();
    const dbEmails = new Set(dbContacts.map(c => c.email.toLowerCase()));
    const dbPhones = new Set(dbContacts.map(c => c.phone.trim()));

    const sheetEmails = new Set();
    const sheetPhones = new Set();

    const successRows = [];
    const errors = [];

    const getCellValue = (cell) => {
      if (!cell || cell.value === null || cell.value === undefined) return '';
      if (typeof cell.value === 'object') {
        if (cell.value.text) return String(cell.value.text).trim();
        if (cell.value.result) return String(cell.value.result).trim();
        return '';
      }
      return String(cell.value).trim();
    };

    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1) return;

      const name = getCellValue(row.getCell(1));
      const email = getCellValue(row.getCell(2));
      const phone = getCellValue(row.getCell(3));

      const rowErrors = [];

      if (!name) rowErrors.push('Name is required');
      if (!email) {
        rowErrors.push('Email is required');
      } else if (!emailRegex.test(email)) {
        rowErrors.push('Invalid email format');
      }
      if (!phone) rowErrors.push('Phone is required');

      if (email && emailRegex.test(email)) {
        const emailLower = email.toLowerCase();
        if (dbEmails.has(emailLower)) {
          rowErrors.push('Email already exists in database');
        } else if (sheetEmails.has(emailLower)) {
          rowErrors.push('Duplicate email in upload file');
        } else {
          sheetEmails.add(emailLower);
        }
      }

      if (phone) {
        if (dbPhones.has(phone)) {
          rowErrors.push('Phone already exists in database');
        } else if (sheetPhones.has(phone)) {
          rowErrors.push('Duplicate phone in upload file');
        } else {
          sheetPhones.add(phone);
        }
      }

      if (rowErrors.length > 0) {
        errors.push({
          row: rowNumber,
          errors: rowErrors
        });
      } else {
        successRows.push({ name, email, phone });
      }
    });

    let successCount = 0;
    for (const data of successRows) {
      try {
        await contactRepository.create(data.name, data.email, data.phone);
        successCount++;
      } catch (err) {
        errors.push({
          row: 'system',
          errors: [`Failed to save contact ${data.name}: ${err.message}`]
        });
      }
    }

    return {
      successCount,
      failureCount: errors.length,
      errors
    };
  }
};

export default contactService;