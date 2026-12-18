import { Router } from 'express';
import { body } from 'express-validator';
import validate from '../middleware/validate.js';
import { protect } from '../middleware/authMiddleware.js';
import { workspaceAccess } from '../middleware/workspaceAccess.js';
import {
  listFiles, createFile, updateFile, deleteFile,
  saveFileVersion, listFileVersions, getFileVersion,
  saveDiagramVersion, listDiagramVersions, getDiagramVersion,
} from '../controllers/fileController.js';

// Mounted at /api/workspaces/:workspaceId
const router = Router({ mergeParams: true });
const read = workspaceAccess();
const write = workspaceAccess('owner', 'editor');

router.use(protect);

// files
router.get('/files', read, listFiles);
router.post(
  '/files',
  write,
  [body('name').trim().notEmpty().withMessage('File name is required')],
  validate,
  createFile
);
router.patch('/files/:fileId', write, updateFile);
router.delete('/files/:fileId', write, deleteFile);

// file versions
router.post('/files/:fileId/versions', write, saveFileVersion);
router.get('/files/:fileId/versions', read, listFileVersions);
router.get('/versions/:versionId', read, getFileVersion);

// diagram versions
router.post('/diagram-versions', write, saveDiagramVersion);
router.get('/diagram-versions', read, listDiagramVersions);
router.get('/diagram-versions/:versionId', read, getDiagramVersion);

export default router;