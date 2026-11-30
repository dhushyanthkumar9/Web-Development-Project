# Campus Lost and Found Portal

Sai University · School of Computing and Data Science · Web Technology and Internet Programming (individual project)

A full-stack, responsive web app where students report lost or found items, search listings, submit claims and track recovery requests.

**Stack:** HTML5, CSS3, JavaScript ES6+ (ES modules, Fetch API, async/await) · Node.js + Express · MongoDB (Mongoose) · JWT auth · Postman · Git/GitHub · Render

## Features
- Home page with recent items, keyword search, filters (category, location, type) and date sorting
- Registration, login, logout, JWT-protected routes, role-based access (user / admin)
- Lost/found report form with validation and optional image (stored as base64, max 1MB)
- Claim management: submit, approve, reject, withdraw; approving a claim marks the item claimed and auto-rejects other pending claims
- User dashboard: my listings, my claims, claims received on my items
- Admin dashboard: statistics, category chart, manage listings/status, claims and users
- **Custom feature:** duplicate-item alert on the report form (`GET /api/items/duplicates`) plus date sorting
- 12 sample items are seeded automatically when the database is empty

## Run locally
1. Install Node.js 20.19+ and create a free MongoDB Atlas cluster (or use local MongoDB).
2. `npm install`
3. Copy `.env.example` to `.env` and fill in `MONGODB_URI` and `JWT_SECRET`.
4. `npm start` and open http://localhost:3000

Demo accounts (created automatically on first start):
| Role | Email | Password |
|---|---|---|
| Admin | admin@sai.edu | Admin@123 |
| User | demo@sai.edu | User@123 |

## Deploy on Render
1. Push this folder to a GitHub repository.
2. In Render: New → Web Service → connect the repo. Build command `npm install`, start command `npm start` (or use the included `render.yaml` Blueprint).
3. Add environment variables `MONGODB_URI` and `JWT_SECRET`.
4. In MongoDB Atlas → Network Access, allow `0.0.0.0/0` so Render can connect.
5. Deploy, then open the Render URL.

## API summary
| Method | Endpoint | Access |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | Public |
| GET | /api/auth/me | Logged in |
| GET | /api/items (q, category, location, type, status, sort) | Public |
| GET | /api/items/meta, /api/items/duplicates, /api/items/:id | Public |
| GET | /api/items/mine | Logged in |
| POST | /api/items | Logged in |
| PUT / DELETE | /api/items/:id | Owner or admin |
| POST | /api/claims | Logged in |
| GET | /api/claims/mine, /api/claims/received | Logged in |
| PATCH | /api/claims/:id (approved/rejected) | Item owner or admin |
| DELETE | /api/claims/:id | Claimant (pending only) |
| GET | /api/admin/stats, /items, /claims, /users | Admin |

## Postman testing
Import `postman/LostFound.postman_collection.json`, set `baseUrl` (local or Render URL) and run the collection with the Collection Runner. It contains 18 requests covering success, invalid input, retrieval, updates, claim submission and unauthorized access. Screenshot the results for your report.

## Security
Passwords hashed with bcrypt, JWT auth, role checks, input validation, regex escaping in search, HTML escaping on the frontend, Helmet headers, image type and size checks.

## AI-use disclosure
This project was built with AI assistance (Claude). Understand and be ready to explain all code during the viva.
