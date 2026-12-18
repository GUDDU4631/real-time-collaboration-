import { Router } from 'express';
import { body } from 'express-validator';
import rateLimit from 'express-rate-limit';
import validate from '../middleware/validate.js';
import { protect } from '../middleware/authMiddleware.js';
import { workspaceAccess } from '../middleware/workspaceAccess.js';
import { explain } from '../controllers/aiController.js';

const router = Router();

const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: { message: 'Too many AI requests, try again in a minute' },
});

// body: { workspaceId, diff, language? }
router.post(
  '/explain',
  protect,
  aiLimiter,
  [body('diff').isString().notEmpty().withMessage('diff is required')],
  validate,
  workspaceAccess(),
  explain
);

export default router;