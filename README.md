# Ride Sharing App (Frontend + Backend)

UI mai koi tabdeeli nahi ki gayi hai. Backend (NestJS) frontend ke saath
pehle se hi match karta hai — same routes, same response shape (`accessToken`),
same base URL (`http://localhost:3000`). Bas ab backend ko chalana hai.

## Folder structure
```
ride-sharing-app/
├── backend/          ← NestJS API (port 3000)
└── rideshare-ui/      ← React frontend (Vite, port 5173) — UNCHANGED
```

## Backend chalane ka tareeqa

1. MongoDB chalao (local ya Atlas). Local ke liye:
   ```
   mongod
   ```
2. `backend/.env` check karo — already ye set hai:
   ```
   JWT_SECRET=your-super-secret-key
   MONGODB_URI=mongodb://localhost:27017/ride_sharing
   ```
   Production mai `JWT_SECRET` zaroor change karna.
3. Install + run:
   ```
   cd backend
   npm install
   npm run start:dev
   ```
   Ye `http://localhost:3000` pe chalega.

## Frontend chalane ka tareeqa (UI mai koi change nahi)

```
cd rideshare-ui
npm install
npm run dev
```

Ye `http://localhost:5173` (Vite default) pe chalega aur backend ko
`http://localhost:3000` pe already call kar raha hai — koi extra
config nahi chahiye.

## Verified matching

- `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`
- `POST /rides`, `GET /rides`, `GET /rides/available`, `GET /rides/:id`
- `PATCH /rides/:id/cancel|accept|start|complete`
- `GET /drivers/earnings`
- Login/Register response `{ accessToken }` — jo `AuthContext.tsx` expect
  karta hai, wahi backend return karta hai.
- `role` values (`CUSTOMER` / `DRIVER`) dono taraf match karte hain.

Backend `npx nest build` se error-free build ho chuka hai — sirf
MongoDB connection chahiye run karne ke liye.
