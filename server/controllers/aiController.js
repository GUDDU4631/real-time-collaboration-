import { explainDiff } from '../services/aiService.js';
import asyncHandler from '../utils/asyncHandler.js';

export const explain = asyncHandler(async (req, res) => {
  const { diff, language } = req.body;
  const explanation = await explainDiff(diff, language);
  res.json(explanation);
});