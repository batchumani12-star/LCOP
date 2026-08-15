# LCOP Printing Press

A full-stack printing-press catalogue and customer-negotiation platform: a premium wedding-card showcase, a commercial printing marketplace, JWT auth with role-based access, an admin dashboard with full product CRUD and image handling, and a real-time chat + quotation system built on Socket.IO.

```
React + Vite + Tailwind  →  Axios  →  Express REST API  →  Mongoose  →  MongoDB
React Socket.IO client   →  Socket.IO server  →  MongoDB
```

## Project structure

```
lcop-printing-press/
├── backend/          Express + MongoDB + Socket.IO API
│   ├── src/
│   │   ├── config/db.js
│   │   ├── models/          User, Product, Conversation, Message, Quotation
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── middleware/      auth, admin-only, upload, error handling
│   │   ├── sockets/chatSocket.js
│   │   └── server.js
│   └── seed/seed.js
└── frontend/         React + Vite + Tailwind SPA
    └── src/
        ├── components/
        ├── pages/            includes pages/admin/*
        ├── context/          AuthContext, ChatContext
        └── services/         api.js (Axios), socket.js (Socket.IO client)
```

## Prerequisites

- Node.js 18+
- A MongoDB instance — either local (`mongod`) or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

## 1. Backend setup

```bash
cd backend
npm install
cp .env.example .env
# edit .env: set MONGO_URI to your local or Atlas connection string,
# and set JWT_SECRET to a long random string
npm run seed     # creates the admin/demo users and product catalogue
npm run server   # starts the API with nodemon on http://localhost:5000
```

Seeding creates:

- Admin: `admin@example.com` / `Admin@123`
- Customer: `user@example.com` / `User@123`
- 8 wedding cards and 26 printing products across pamphlets, brochures, business cards, flyers, posters and letterheads

**Change these demo credentials before deploying to production.**

## 2. Frontend setup

```bash
cd frontend
npm install
cp .env.example .env
# edit .env if your API isn't on the default port
npm run dev      # starts Vite on http://localhost:5173
```

Open `http://localhost:5173`. Log in as the admin to reach `/admin/dashboard`, or as the demo customer to browse and start a negotiation.

## Environment variables

**backend/.env**

| Variable | Purpose |
|---|---|
| `PORT` | API port (default 5000) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign auth tokens — change this |
| `JWT_EXPIRES_IN` | Token lifetime, e.g. `7d` |
| `CLIENT_URL` | Frontend origin, used for CORS and Socket.IO |
| `CLOUDINARY_*` | Optional — wire into `uploadMiddleware.js` for production image storage instead of local disk |

**frontend/.env**

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | Base URL of the REST API, e.g. `http://localhost:5000/api` |
| `VITE_SOCKET_URL` | Base URL of the Socket.IO server, e.g. `http://localhost:5000` |

## API reference

All responses follow `{ success, message, data }` on success and `{ success: false, message, error }` on failure.

### Auth
```
POST   /api/auth/register     { name, email, phone, password }
POST   /api/auth/login        { email, password }
GET    /api/auth/me           (protected)
POST   /api/auth/logout       (protected)
```

### Products
```
GET    /api/products                 ?search&category&productType&minPrice&maxPrice&size&paperType&sort&featured&page&limit
GET    /api/products/wedding-cards   same filters, productType fixed to WEDDING_CARD
GET    /api/products/printing        same filters, productType fixed to PRINTING_PRODUCT
GET    /api/products/:id
POST   /api/products                 (admin only)
PUT    /api/products/:id             (admin only)
DELETE /api/products/:id             (admin only)
```

### Users
```
GET    /api/users            (admin only)
GET    /api/users/:id        (admin only)
```

### Conversations & messages
```
GET    /api/conversations               (protected — admin sees all, customer sees their own)
POST   /api/conversations               { productId } — finds or creates an open conversation
GET    /api/conversations/:id
GET    /api/conversations/:id/messages
POST   /api/conversations/:id/messages  { message, messageType }
```

### Quotations
```
POST   /api/quotations       (admin only) { conversationId, productId, userId, quantity, originalPrice, negotiatedPrice, notes, validUntil }
GET    /api/quotations       (protected — admin sees all, customer sees their own)
GET    /api/quotations/:id
PUT    /api/quotations/:id   customers may only set status to ACCEPTED or REJECTED; admins may edit any field
```

## Real-time chat (Socket.IO)

Client connects with `auth: { token: <jwt> }`. Events:

- `conversation:join` / `conversation:leave` — join/leave a conversation room
- `message:send` `{ conversationId, message }` → broadcasts `message:new`
- `typing:start` / `typing:stop` `{ conversationId }`
- `message:read` `{ conversationId }` → broadcasts `message:read`
- `presence:update` `{ userId, online }` — broadcast on connect/disconnect

## Security notes

- Passwords are hashed with bcrypt; `passwordHash` is never returned in API responses.
- All admin-only routes are protected server-side by `authMiddleware` + `adminMiddleware` — the frontend hiding a button is not treated as authorization.
- `express-mongo-sanitize` strips Mongo operators from user input.
- Login and register are rate-limited (20 requests / 15 min / IP).
- Uploaded images are restricted to jpeg/jpg/png/webp and 5MB by `uploadMiddleware.js`.
- For production, swap local disk uploads for Cloudinary/S3 and put the API behind HTTPS.

## What's stubbed vs complete

This is a real, wired-up full stack (not a mock): every list you see in the UI is fetched from MongoDB through the REST API, and chat/quotations are live through Socket.IO + MongoDB. To keep the codebase reviewable, a few things are intentionally minimal and are natural next steps:

- Image upload UI in the admin product form (the `POST /api/products` route and `uploadMiddleware.js` are ready; wire a `<input type="file">` + `multipart/form-data` request to it)
- Quotation creation UI inside the admin chat view (the `POST /api/quotations` endpoint is ready; add a small form in `AdminConversations`/`ChatWindow`)
- Skeleton loading states use simple text; swap in animated placeholders if desired
- Cloudinary/S3 integration (env vars are present; the upload middleware currently writes to local disk)

## Deployment

- **Backend**: deploy to any Node host (Render, Railway, Fly.io, a VPS). Set all `backend/.env` vars in the host's environment config, and point `MONGO_URI` at Atlas.
- **Frontend**: `npm run build` in `frontend/` produces `dist/`, deployable to Vercel, Netlify, or any static host. Set `VITE_API_URL`/`VITE_SOCKET_URL` to your deployed backend's URL at build time.
- Update `CLIENT_URL` in the backend `.env` to your deployed frontend origin so CORS and Socket.IO allow it.
