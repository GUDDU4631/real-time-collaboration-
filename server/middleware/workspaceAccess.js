import mongoose from 'mongoose';
import Workspace from '../models/Workspace.js';
import asyncHandler from '../utils/asyncHandler.js';

// Usage: workspaceAccess() any member | workspaceAccess('owner','editor') restricted
export const workspaceAccess = (...roles) =>
  asyncHandler(async (req, res, next) => {
    const id = req.params.workspaceId || req.body.workspaceId;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid workspace id' });
    }
    const workspace = await Workspace.findById(id);
    if (!workspace) return res.status(404).json({ message: 'Workspace not found' });

    const member = workspace.members.find((m) => m.user.equals(req.user._id));
    if (!member) return res.status(403).json({ message: 'You are not a member of this workspace' });
    if (roles.length && !roles.includes(member.role)) {
      return res.status(403).json({ message: 'Insufficient permissions' });
    }
    req.workspace = workspace;
    req.memberRole = member.role;
    next();
  });