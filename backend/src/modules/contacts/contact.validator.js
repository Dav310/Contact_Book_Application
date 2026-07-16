import { body, param, query } from 'express-validator';
import contactRepository from './contact.repository.js';

export const createContactValidator = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ max: 255 }).withMessage('Name cannot exceed 255 characters'),

  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Invalid email format')
    .custom(async (email) => {
      const existing = await contactRepository.findByEmail(email);
      if (existing) {
        throw new Error('Email already exists');
      }
      return true;
    }),

  body('phone')
    .trim()
    .notEmpty().withMessage('Phone is required')
    .custom(async (phone) => {
      const existing = await contactRepository.findByPhone(phone);
      if (existing) {
        throw new Error('Phone already exists');
      }
      return true;
    })
];

export const updateContactValidator = [
  param('id')
    .isInt({ min: 1 }).withMessage('Invalid contact ID'),

  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ max: 255 }).withMessage('Name cannot exceed 255 characters'),

  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Invalid email format')
    .custom(async (email, { req }) => {
      const id = req.params.id;
      const existing = await contactRepository.checkDuplicateForUpdate(email, '', id);
      if (existing) {
        throw new Error('Email already exists');
      }
      return true;
    }),

  body('phone')
    .trim()
    .notEmpty().withMessage('Phone is required')
    .custom(async (phone, { req }) => {
      const id = req.params.id;
      const existing = await contactRepository.checkDuplicateForUpdate('', phone, id);
      if (existing) {
        throw new Error('Phone already exists');
      }
      return true;
    })
];

export const listContactsValidator = [
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1 }).withMessage('Limit must be a positive integer'),
  query('sortBy')
    .optional()
    .isIn(['name', 'email', 'created_at']).withMessage('Invalid sort field'),
  query('sortOrder')
    .optional()
    .toUpperCase()
    .isIn(['ASC', 'DESC']).withMessage('Sort order must be ASC or DESC')
];

export const batchDeleteValidator = [
  body('ids')
    .isArray({ min: 1 }).withMessage('IDs must be a non-empty array')
    .custom((ids) => {
      if (!ids.every(id => Number.isInteger(id) && id > 0)) {
        throw new Error('All IDs must be positive integers');
      }
      return true;
    })
];
