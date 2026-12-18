import mongoose from 'mongoose';

const workspaceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    members: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        role: { type: String, enum: ['owner', 'editor', 'viewer'], default: 'editor' },
        _id: false,
      },
    ],
    inviteToken: { type: String, unique: true, index: true },
  },
  { timestamps: true }
);

export default mongoose.model('Workspace', workspaceSchema);