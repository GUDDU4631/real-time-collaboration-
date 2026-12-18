import mongoose from 'mongoose';

// Metadata only. Live content lives in the Yjs doc "<workspaceId>/code:<fileId>"
const fileSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    language: { type: String, default: 'javascript' },
    workspaceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace', required: true, index: true },
  },
  { timestamps: true }
);

export default mongoose.model('File', fileSchema);