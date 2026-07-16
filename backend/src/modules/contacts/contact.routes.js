import { Router } from 'express';
import multer from 'multer';
import contactController from './contact.controller.js';
import {
  createContactValidator,
  updateContactValidator,
  listContactsValidator,
  batchDeleteValidator
} from './contact.validator.js';
import { param } from 'express-validator';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

router.get('/export', contactController.export);
router.post('/upload', upload.single('file'), contactController.upload);

router.post('/', createContactValidator, contactController.create);
router.get('/', listContactsValidator, contactController.list);

router.get(
  '/:id',
  [param('id').isInt({ min: 1 }).withMessage('Invalid contact ID')],
  contactController.getById 
);

router.put('/:id', updateContactValidator, contactController.update);

router.delete(
  '/:id',
  [param('id').isInt({ min: 1 }).withMessage('Invalid contact ID')],
  contactController.delete
);

router.delete('/', batchDeleteValidator, contactController.batchDelete);

export default router;