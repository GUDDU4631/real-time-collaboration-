import 'dotenv/config';
import http from 'http';
import { WebSocketServer } from 'ws';
import jwt from 'jsonwebtoken';
import * as Y from 'yjs';
import * as syncProtocol from 'y-protocols/sync';
import * as awarenessProtocol from 'y-protocols/awareness';
import * as encoding from 'lib0/encoding';
import * as decoding from 'lib0/decoding';
import { connectDB, loadDoc, saveDoc, hasAccess } from './persistence.js';

const PORT = process.env.PORT || 1234;
const MSG_SYNC = 0;
const MSG_AWARENESS = 1;
const SAVE_DELAY = 2000;

const docs = new Map();       // docName -> Promise<SharedDoc>
const saveTimers = new Map(); // docName -> timeout

const scheduleSave = (doc) => {
    clearTimeout(saveTimers.get(doc.name));
    saveTimers.set(
        doc.name,
        setTimeout(() => saveDoc(doc.name, doc).catch(console.error), SAVE_DELAY)
    );
};

class SharedDoc extends Y.Doc {
    constructor(name) {
        super({ gc: true });
        this.name = name;
        this.conns = new Map(); // ws -> Set<awareness clientIDs>
        this.awareness = new awarenessProtocol.Awareness(this);
        this.awareness.setLocalState(null);

        this.awareness.on('update', ({ added, updated, removed }, origin) => {
            if (origin && this.conns.has(origin)) {
                const ids = this.conns.get(origin);
                added.forEach((id) => ids.add(id));
                removed.forEach((id) => ids.delete(id));
            }
            const enc = encoding.createEncoder();
            encoding.writeVarUint(enc, MSG_AWARENESS);
            encoding.writeVarUint8Array(
                enc,
                awarenessProtocol.encodeAwarenessUpdate(this.awareness, [...added, ...updated, ...removed])
            );
            const msg = encoding.toUint8Array(enc);
            this.conns.forEach((_, c) => send(this, c, msg));
        });

        this.on('update', (update) => {
            const enc = encoding.createEncoder();
            encoding.writeVarUint(enc, MSG_SYNC);
            syncProtocol.writeUpdate(enc, update);
            const msg = encoding.toUint8Array(enc);
            this.conns.forEach((_, c) => send(this, c, msg));
        });
    }
}

const getDoc = (name) => {
    if (!docs.has(name)) {
        docs.set(
            name,
            (async () => {
                const doc = new SharedDoc(name);
                await loadDoc(name, doc);
                doc.on('update', () => scheduleSave(doc)); // attach after load
                return doc;
            })()
        );
    }
    return docs.get(name);
};

const send = (doc, conn, msg) => {
    if (conn.readyState !== 1) return closeConn(doc, conn);
    conn.send(msg, (err) => err && closeConn(doc, conn));
};

const closeConn = async (doc, conn) => {
    if (doc.conns.has(conn)) {
        const ids = doc.conns.get(conn);
        doc.conns.delete(conn);
        awarenessProtocol.removeAwarenessStates(doc.awareness, [...ids], null);

        if (doc.conns.size === 0) {
            clearTimeout(saveTimers.get(doc.name));
            try { await saveDoc(doc.name, doc); } catch (e) { console.error(e); }
            if (doc.conns.size === 0) { // nobody joined while saving
                docs.delete(doc.name);
                doc.destroy();
            }
        }
    }
    conn.close();
};

const setupConnection = async (conn, docName) => {
    conn.binaryType = 'arraybuffer';
    const doc = await getDoc(docName);
    doc.conns.set(conn, new Set());

    conn.on('message', (data) => {
        try {
            const dec = decoding.createDecoder(new Uint8Array(data));
            const type = decoding.readVarUint(dec);
            if (type === MSG_SYNC) {
                const enc = encoding.createEncoder();
                encoding.writeVarUint(enc, MSG_SYNC);
                syncProtocol.readSyncMessage(dec, enc, doc, conn);
                if (encoding.length(enc) > 1) send(doc, conn, encoding.toUint8Array(enc));
            } else if (type === MSG_AWARENESS) {
                awarenessProtocol.applyAwarenessUpdate(doc.awareness, decoding.readVarUint8Array(dec), conn);
            }
        } catch (err) {
            console.error('Bad message:', err.message);
        }
    });

    // heartbeat
    let alive = true;
    const ping = setInterval(() => {
        if (!alive) { clearInterval(ping); return closeConn(doc, conn); }
        alive = false;
        try { conn.ping(); } catch { closeConn(doc, conn); }
    }, 30000);
    conn.on('pong', () => (alive = true));
    conn.on('close', () => { clearInterval(ping); closeConn(doc, conn); });

    // initial sync: step 1 + current awareness states
    const enc = encoding.createEncoder();
    encoding.writeVarUint(enc, MSG_SYNC);
    syncProtocol.writeSyncStep1(enc, doc);
    send(doc, conn, encoding.toUint8Array(enc));

    const states = doc.awareness.getStates();
    if (states.size > 0) {
        const aenc = encoding.createEncoder();
        encoding.writeVarUint(aenc, MSG_AWARENESS);
        encoding.writeVarUint8Array(
            aenc,
            awarenessProtocol.encodeAwarenessUpdate(doc.awareness, [...states.keys()])
        );
        send(doc, conn, encoding.toUint8Array(aenc));
    }
};

// ---------- HTTP + WebSocket server ----------
const server = http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('collab-server running');
});

const wss = new WebSocketServer({ noServer: true });
wss.on('connection', (ws, req, docName) => setupConnection(ws, docName));

// Client URL: ws://host:1234/<workspaceId>/<docName>?token=<JWT>
server.on('upgrade', async (req, socket, head) => {
    try {
        const url = new URL(req.url, 'http://localhost');
        const parts = url.pathname.split('/').filter(Boolean).map(decodeURIComponent);
        const [workspaceId, ...rest] = parts;
        const docName = rest.join('/');
        const token = url.searchParams.get('token');
        if (!workspaceId || !docName || !token) throw new Error('Missing params');

        const payload = jwt.verify(token, process.env.JWT_SECRET);
        const userId = payload.id || payload._id || payload.userId;
        if (!(await hasAccess(workspaceId, userId))) throw new Error('No access');

        wss.handleUpgrade(req, socket, head, (ws) =>
            wss.emit('connection', ws, req, `${workspaceId}/${docName}`)
        );
    } catch (err) {
        socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n');
        socket.destroy();
    }
});

await connectDB();
server.listen(PORT, () => console.log(`Collab server on port ${PORT}`));