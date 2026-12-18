import mongoose from 'mongoose';
import * as Y from 'yjs';

// One snapshot per document (e.g. "<workspaceId>/code:<fileId>" or "<workspaceId>/diagram")
const YDocState = mongoose.models.YDocState || mongoose.model(
    'YDocState',
    new mongoose.Schema(
        { docName: { type: String, required: true, unique: true }, state: Buffer },
        { timestamps: true }
    )
);

// Reads the same "workspaces" collection your Express server uses.
// Assumes: { owner: ObjectId, members: [{ user: ObjectId, role }] }
const Workspace = mongoose.models.Workspace || mongoose.model(
    'Workspace',
    new mongoose.Schema({}, { strict: false })
);

export async function connectDB() {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');
}

export async function loadDoc(docName, ydoc) {
    const saved = await YDocState.findOne({ docName }).lean();
    if (saved?.state) Y.applyUpdate(ydoc, new Uint8Array(saved.state.buffer ?? saved.state));
}

export async function saveDoc(docName, ydoc) {
    const state = Buffer.from(Y.encodeStateAsUpdate(ydoc));
    await YDocState.updateOne({ docName }, { $set: { state } }, { upsert: true });
}

export async function hasAccess(workspaceId, userId) {
    if (!mongoose.isValidObjectId(workspaceId) || !mongoose.isValidObjectId(userId)) return false;
    const ws = await Workspace.exists({
        _id: workspaceId,
        $or: [{ owner: userId }, { 'members.user': userId }],
    });
    return !!ws;
}