import { nanoid } from 'nanoid';
import Workspace from '../models/Workspace.js';
import File from '../models/File.js';
import FileVersion from '../models/FileVersion.js';
import DiagramVersion from '../models/DiagramVersion.js';
import YDocState from '../models/YDocState.js';
import asyncHandler from '../utils/asyncHandler.js';

export const createWorkspace = asyncHandler(async (req, res) => {
  const workspace = await Workspace.create({
    name: req.body.name,
    owner: req.user._id,
    members: [{ user: req.user._id, role: 'owner' }],
    inviteToken: nanoid(10),
  });
  await File.create({ name: 'main.js', language: 'javascript', workspaceId: workspace._id });
  res.status(201).json(workspace);
});

export const getMyWorkspaces = asyncHandler(async (req, res) => {
  const list = await Workspace.find({ 'members.user': req.user._id })
    .populate('members.user', 'name email')
    .sort('-updatedAt');
  res.json(list);
});

export const getWorkspace = asyncHandler(async (req, res) => {
  const ws = await req.workspace.populate('members.user', 'name email');
  res.json({ ...ws.toObject(), myRole: req.memberRole });
});

export const renameWorkspace = asyncHandler(async (req, res) => {
  req.workspace.name = req.body.name;
  await req.workspace.save();
  res.json(req.workspace);
});

export const deleteWorkspace = asyncHandler(async (req, res) => {
  const id = req.workspace._id;
  await Promise.all([
    File.deleteMany({ workspaceId: id }),
    FileVersion.deleteMany({ workspaceId: id }),
    DiagramVersion.deleteMany({ workspaceId: id }),
    YDocState.deleteMany({ docName: new RegExp(`^${id}/`) }),
    req.workspace.deleteOne(),
  ]);
  res.json({ message: 'Workspace deleted' });
});

// Invite link: /join/:token
export const invitePreview = asyncHandler(async (req, res) => {
  const ws = await Workspace.findOne({ inviteToken: req.params.token }).populate('owner', 'name');
  if (!ws) return res.status(404).json({ message: 'Invalid invite link' });
  res.json({ _id: ws._id, name: ws.name, invitedBy: ws.owner.name });
});

export const joinWorkspace = asyncHandler(async (req, res) => {
  const ws = await Workspace.findOne({ inviteToken: req.params.token });
  if (!ws) return res.status(404).json({ message: 'Invalid invite link' });

  if (!ws.members.some((m) => m.user.equals(req.user._id))) {
    ws.members.push({ user: req.user._id, role: 'editor' });
    await ws.save();
  }
  res.json({ _id: ws._id, name: ws.name });
});

export const regenerateInvite = asyncHandler(async (req, res) => {
  req.workspace.inviteToken = nanoid(10);
  await req.workspace.save();
  res.json({ inviteToken: req.workspace.inviteToken });
});