import { Router } from 'express';
import { body } from 'express-validator';
import validate from '../middleware/validate.js';
import { protect } from '../middleware/authMiddleware.js';
import { workspaceAccess } from '../middleware/workspaceAccess.js';
import {
  createWorkspace, getMyWorkspaces, getWorkspace, renameWorkspace,
  deleteWorkspace, invitePreview, joinWorkspace, regenerateInvite,
} from '../controllers/workspaceController.js';

const router = Router();
const nameRule = body('name').trim().notEmpty().withMessage('Workspace name is required');

router.use(protect);

router.route('/').get(getMyWorkspaces).post([nameRule], validate, createWorkspace);

// invite links (must be before "/:workspaceId")
router.get('/join/:token', invitePreview);
router.post('/join/:token', joinWorkspace);

router
  .route('/:workspaceId')
  .get(workspaceAccess(), getWorkspace)
  .patch(workspaceAccess('owner', 'editor'), [nameRule], validate, renameWorkspace)
  .delete(workspaceAccess('owner'), deleteWorkspace);

router.post('/:workspaceId/invite/regenerate', workspaceAccess('owner'), regenerateInvite);

export default router;