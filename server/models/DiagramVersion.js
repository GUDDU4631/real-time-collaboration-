import mongoose from 'mongoose';

const diagramVersionSchema = new mongoose.Schema(
  {
    workspaceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace', required: true, index: true },
    nodes: { type: Array, default: [] },
    edges: { type: Array, default: [] },
    label: { type: String, default: '' },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

export default mongoose.model('DiagramVersion', diagramVersionSchema);