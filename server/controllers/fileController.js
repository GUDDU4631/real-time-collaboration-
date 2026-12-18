import mongoose from 'mongoose';
import File from '../models/File.js';
import FileVersion from '../models/FileVersion.js';
import DiagramVersion from '../models/DiagramVersion.js';
import YDocState from '../models/YDocState.js';
import asyncHandler from '../utils/asyncHandler.js';

const findFile = async (req, res) => {
  const { fileId, workspaceId } = req.params;
  if (!mongoose.isValidObjectId(fileId)) {
    res.status(400).json({ message: 'Invalid file id' });
    return null;
  }
  const file = await File.findOne({ _id: fileId, workspaceId });
  if (!file) res.status(404).json({ message: 'File not found' });
  return file;
};

// ----- files -----
export const listFiles = asyncHandler(async (req, res) => {
  res.json(await File.find({ workspaceId: req.params.workspaceId }).sort('name'));
});

export const createFile = asyncHandler(async (req, res) => {
  const { name, language } = req.body;
  const file = await File.create({ name, language, workspaceId: req.params.workspaceId });
  res.status(201).json(file);
});

export const updateFile = asyncHandler(async (req, res) => {
  const file = await findFile(req, res);
  if (!file) return;
  if (req.body.name) file.name = req.body.name;
  if (req.body.language) file.language = req.body.language;
  await file.save();
  res.json(file);
});

export const deleteFile = asyncHandler(async (req, res) => {
  const file = await findFile(req, res);
  if (!file) return;
  await Promise.all([
    FileVersion.deleteMany({ fileId: file._id }),
    YDocState.deleteOne({ docName: `${req.params.workspaceId}/code:${file._id}` }),
    file.deleteOne(),
  ]);
  res.json({ message: 'File deleted' });
});

// ----- file versions -----
export const saveFileVersion = asyncHandler(async (req, res) => {
  const file = await findFile(req, res);
  if (!file) return;
  const version = await FileVersion.create({
    fileId: file._id,
    workspaceId: req.params.workspaceId,
    content: req.body.content ?? '',
    label: req.body.label || '',
    author: req.user._id,
  });
  res.status(201).json(version);
});

export const listFileVersions = asyncHandler(async (req, res) => {
  const file = await findFile(req, res);
  if (!file) return;
  const versions = await FileVersion.find({ fileId: file._id })
    .select('-content')
    .populate('author', 'name')
    .sort('-createdAt')
    .limit(50);
  res.json(versions);
});

export const getFileVersion = asyncHandler(async (req, res) => {
  const { versionId, workspaceId } = req.params;
  if (!mongoose.isValidObjectId(versionId)) return res.status(400).json({ message: 'Invalid id' });
  const v = await FileVersion.findOne({ _id: versionId, workspaceId }).populate('author', 'name');
  if (!v) return res.status(404).json({ message: 'Version not found' });
  res.json(v);
});

// ----- diagram versions -----
export const saveDiagramVersion = asyncHandler(async (req, res) => {
  const { nodes = [], edges = [], label = '' } = req.body;
  const v = await DiagramVersion.create({
    workspaceId: req.params.workspaceId,
    nodes,
    edges,
    label,
    author: req.user._id,
  });
  res.status(201).json(v);
});

export const listDiagramVersions = asyncHandler(async (req, res) => {
  const list = await DiagramVersion.find({ workspaceId: req.params.workspaceId })
    .select('-nodes -edges')
    .populate('author', 'name')
    .sort('-createdAt')
    .limit(50);
  res.json(list);
});

export const getDiagramVersion = asyncHandler(async (req, res) => {
  const { versionId, workspaceId } = req.params;
  if (!mongoose.isValidObjectId(versionId)) return res.status(400).json({ message: 'Invalid id' });
  const v = await DiagramVersion.findOne({ _id: versionId, workspaceId });
  if (!v) return res.status(404).json({ message: 'Version not found' });
  res.json(v);
});