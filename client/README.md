# CollabSandbox client (React + Vite + Tailwind)

## Run
1. Start MongoDB, then:  `cd server && npm run dev`        (API  -> :5000)
2. `cd collab-server && npm run dev`                         (Yjs  -> :1234)
3. `cd client && npm install && npm run dev`                 (App  -> :5173)

Env (`client/.env`):
VITE_API_URL=http://localhost:5000/api
VITE_WS_URL=ws://localhost:1234

`server/.env` must have CLIENT_URL=http://localhost:5173 and the same JWT_SECRET as collab-server.
