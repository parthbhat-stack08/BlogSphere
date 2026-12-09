# BlogSphere

BlogSphere is a MERN blogging platform with public blog discovery, accounts and author dashboards, comments, likes, bookmarks, category management, and an admin area. The original teacher README has been preserved as [README1.md](README1.md).

## Implemented features

- Public home, blog listing and detail, author profiles, About, and Contact pages.
- Blog search, category/tag filters, sorting, and server-side pagination.
- JWT registration/login, protected pages, editable profiles, and password changes.
- Author-owned drafts and published posts, with publish/unpublish controls.
- Comments, likes, and bookmarks for authenticated users.
- Admin dashboard, user role/status management, category management, blog moderation, and contact inquiries.
- API routes under `/api/v1`, with health check at `/health`.
- Postman collection: `docs/BlogSphere_Postman.json` (50 routes from the teacher API directory).

## Technology

Versions below are the locked versions in the project lockfiles; package manifests define the supported ranges.

| Area | Technology | Version |
|---|---|---:|
| Runtime | Node.js | 20.19+ recommended (Mongoose 9 requirement) |
| Frontend | React / React DOM | 18.3.1 |
| Frontend build | Vite | 6.4.6 |
| Routing | React Router | 6.30.2 |
| HTTP client | Axios | 1.22.0 |
| Backend | Express | 4.22.3 |
| ODM | Mongoose | 9.13.2 |
| Password hashing | bcryptjs | 3.0.3 |
| Rate limiting | express-rate-limit | 8.7.5 |
| Tokens | jsonwebtoken | 9.0.3 |

Plain CSS is used for the frontend. MongoDB may be local or hosted. No deployment is claimed by this README.

## Project layout

```text
client/
  src/components/       Auth, blog, common, and layout components
  src/context/          AuthContext
  src/pages/             Public, user, and admin pages
  src/services/api.js    Axios API client
  .env.example
  package.json
server/
  scripts/seed.js
  src/config/            MongoDB connection
  src/controllers/       Auth, user, blog, social, category, inquiry, admin
  src/middleware/        Auth, role, rate limit, and error handling
  src/models/            User, Blog, Category, Comment, Like, Bookmark, ContactMessage
  src/routes/            Express routers
  src/utils/             Token, blog relation-write, and delete helpers
  .env.example
  package.json
docs/BlogSphere_Postman.json
README.md
README1.md              Preserved teacher-provided README
```

## Prerequisites

- Node.js 20.19 or later and npm. Mongoose 9.13.2 declares Node `>=20.19.0`.
- MongoDB local installation or an Atlas connection string.
- Postman for API verification.

There is no root `package.json`; install and run the server and client separately.

## Server setup

From the project root, copy the example and edit `server/.env`:

```powershell
Copy-Item server/.env.example server/.env
```

```dotenv
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/blogsphere_db
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173
```

For Atlas, replace `MONGO_URI` with the private connection string and keep it out of Git and documentation. `CLIENT_URL` must be the frontend **origin** (scheme and host, with optional port; no path). In production it is required; the server rejects a missing or invalid value. In development, localhost:5173 is the fallback.

Install and start the API:

```powershell
cd server
npm ci
npm run dev
```

The API defaults to `http://localhost:5000`; health is `http://localhost:5000/health`.

### MongoDB and blog deletion

The sample `MONGO_URI` points to a local standalone MongoDB server. Routes 19 and 47 remove a blog and its comments, likes, and bookmarks as one transaction. They require a MongoDB replica set or sharded cluster; on a standalone deployment, deletion fails safely with HTTP 503 and does not fall back to partial cleanup. If enabling transactions locally, back up the database first and follow MongoDB's [standalone-to-replica-set procedure](https://www.mongodb.com/docs/manual/tutorial/convert-standalone-to-replica-set/). Do not expose an unauthenticated local database to the network.

### Optional sample data

`npm run seed` upserts five sample categories and ten sample blogs by slug. It preserves unrelated records, but updates matching seeded records. Run it only when sample data is wanted in a development database; it is not required to start the application.

## Client setup

In a second terminal:

```powershell
Copy-Item client/.env.example client/.env
cd client
npm ci
npm run dev
```

The Vite client defaults to `http://localhost:5000/api/v1`. `VITE_API_URL` can override that base URL, for example:

```dotenv
VITE_API_URL=http://localhost:5000/api/v1
```

The client sends a stored JWT as `Authorization: Bearer <token>` for authenticated requests.

## Authentication and admin setup

Register a normal account through the application. Public registration always assigns the `user` role; it does not accept a role from the request. There is no public admin bootstrap endpoint. To designate an administrator for local testing, use MongoDB Compass with trusted local database access to update only the selected account's `role` field to `admin`, matching by its exact email. Do not share credentials or tokens. Then sign in again and use the admin pages.

## Postman

Import `docs/BlogSphere_Postman.json` (Postman Collection v2.1) and create/select an environment. Set `baseUrl` to `http://localhost:5000/api/v1` and `serverUrl` to `http://localhost:5000`. Register disposable User A, User B, and admin-candidate accounts through normal registration; promote the admin candidate manually as described above. Use request 03 with `loginTarget=userA`, `userB`, or `admin` to save the matching token. Set the test resource IDs/slugs listed in the collection environment variables, including a published blog and separate disposable owner/admin delete targets. The collection saves response IDs and tokens into the active environment.

Use only a disposable development database for create/update/delete requests. Supply separate disposable IDs for the owner-delete and admin-delete requests, plus a `categoryInUseId` that is referenced by a blog. The rate-limit test shares one limiter across registration and login: set `loginMode=rate-limit`, reset `rateLimitAttempt=0`, wait until the auth window is clear, then run request 03 for 11 iterations from one client key. Expect 401 for attempts 1–10 and 429 for attempt 11. Route 47's successful case requires transactions.

## Available scripts and checks

Server scripts (`cd server`):

- `npm run dev` — start with Nodemon.
- `npm start` — start with Node.
- `npm run seed` — optional sample data upsert described above.

Client scripts (`cd client`):

- `npm run dev` — Vite development server.
- `npm run lint` — ESLint.
- `npm run build` — production build.
- `npm run preview` — preview the built client.

The server package currently has no automated test suite; its `npm test` script is a placeholder. Use the Postman collection for API tests and the client lint/build scripts for frontend checks. Do not run destructive requests against real data.

## CORS and deployment

The API allows the single origin configured by `CLIENT_URL`; wildcard origins are not used. Set it to the deployed frontend origin when hosting the API. Set `VITE_API_URL` to the hosted API's `/api/v1` URL when building the client. MongoDB Atlas, Render, and Vercel deployment are optional and have not been verified or configured here.
