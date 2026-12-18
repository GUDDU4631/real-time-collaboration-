import mongoose from 'mongoose';

// Same schema the collab-server writes to (shared collection)
export default mongoose.models.YDocState || mongoose.model(
  'YDocState',
  new mongoose.Schema(
    { docName: { type: String, required: true, unique: true }, state: Buffer },
    { timestamps: true }
  )
);