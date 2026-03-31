import { Router } from 'express';
import {
  getPages,
  getTrash,
  getPage,
  createPage,
  updatePage,
  archivePage,
  restorePage,
  permanentDelete,
  reorderPage,
} from '../controllers/pageController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Static routes BEFORE parameterized routes
router.get('/', getPages);
router.get('/trash', getTrash);
router.post('/', createPage);

// Parameterized routes
router.get('/:id', getPage);
router.patch('/:id', updatePage);
router.delete('/:id', archivePage);
router.patch('/:id/restore', restorePage);
router.delete('/:id/permanent', permanentDelete);
router.patch('/:id/reorder', reorderPage);

export default router;
