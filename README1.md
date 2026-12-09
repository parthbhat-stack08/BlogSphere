# BlogSphere — MERN Stack Student Capstone (Basic Edition)

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white)

**Course:** Full Stack Web Development (MERN Track)
**Project Mode:** Solo Capstone
**Level:** Beginner to Intermediate
**Total API Routes:** 50

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Learning Objectives](#2-learning-objectives)
3. [Technology Stack](#3-technology-stack)
4. [User Roles and Permission Matrix](#4-user-roles-and-permission-matrix)
5. [Frontend Pages](#5-frontend-pages)
6. [Database Design (Mongoose Models)](#6-database-design-mongoose-models)
7. [REST API Specification (50 Endpoints)](#7-rest-api-specification-50-endpoints)
8. [Security Requirements (Rate Limiting and RBAC)](#8-security-requirements-rate-limiting-and-rbac)
9. [Step-by-Step Milestone Roadmap](#9-step-by-step-milestone-roadmap)
10. [Folder Structure](#10-folder-structure)
11. [Local Setup Guide](#11-local-setup-guide)
12. [Postman Testing Sequence](#12-postman-testing-sequence)
13. [Evaluation Rubric](#13-evaluation-rubric-100-marks)
14. [Final Submission Checklist](#14-final-submission-checklist)

---

## 1. Project Overview

### 1.1 Problem Statement

Platforms like Medium and Dev.to let visitors read articles, authors write and publish them, readers like, comment and bookmark, and admins moderate everything. Most beginner tutorials teach React, Express and MongoDB as separate pieces. This capstone makes you connect them into **one working, multi-role web application**.

### 1.2 The Goal

Build **BlogSphere**, a blogging platform with a small admin CMS, using the MERN stack (MongoDB, Express.js, React.js, Node.js). You will build a React frontend, a REST API with JWT authentication, role-based access control and rate limiting, and a MongoDB database with related collections.


**Kept (already taught in class):**

- REST APIs with MVC structure (routes, controllers, models)
- JWT authentication with bcrypt password hashing
- **Role-based access control (RBAC)** with a user role and an admin role
- **Rate limiting** with `express-rate-limit`
- React Router, Context API, protected routes and admin routes
- Search, filter, sort and server-side pagination
- CORS and environment variables

---

## 2. Learning Objectives

After completing this capstone you will be able to:

1. Explain the request-response cycle and design clean REST endpoints.
2. Build React functional components, use React Router v6 and manage login state with the Context API.
3. Build Express routes, controllers and middleware with a consistent JSON response format and one central error handler.
4. Design MongoDB collections with Mongoose and connect them using `ref` and `populate`.
5. Secure an app with JWT, bcrypt, role-based access control and rate limiting.
6. Implement search, filtering, sorting and pagination on the server.
7. Test every API in Postman and use Git professionally.

---

## 3. Technology Stack

| Layer | Technology | Why |
|---|---|---|
| Frontend | React 18 + Vite | Fast setup and modern JSX |
| Routing | React Router v6 | Client-side pages without reload |
| State | Context API | Simple global auth state |
| Styling | Plain CSS (CSS variables, flexbox, grid) | No framework lock-in |
| Backend | Node.js 18+ and Express | Middleware-based web server |
| Database | MongoDB (Atlas or local) + Mongoose | Schemas, validation, relations |
| Auth | JWT + bcryptjs | Stateless tokens and hashed passwords |
| Protection | express-rate-limit, cors | Rate limiting and origin control |
| Logging | morgan | See each request in the terminal |

```
React (Vite)  ──HTTP JSON + JWT──►  Express API  ──Mongoose──►  MongoDB
```

---

## 4. User Roles and Permission Matrix

There are three types of visitors:

- **Guest:** not logged in.
- **User:** registered author and reader (`role: 'user'`).
- **Admin:** platform manager (`role: 'admin'`).

| Capability | Guest | User | Admin |
|---|:---:|:---:|:---:|
| Browse, search and read published blogs | ✅ | ✅ | ✅ |
| Filter by category and tag | ✅ | ✅ | ✅ |
| View public author profiles | ✅ | ✅ | ✅ |
| Submit a contact inquiry | ✅ | ✅ | ✅ |
| Register and log in | ✅ | — | — |
| Create blog (draft or published) | ❌ | ✅ | ✅ |
| Edit and delete **own** blogs | ❌ | ✅ | ✅ |
| Like and bookmark blogs | ❌ | ✅ | ✅ |
| Comment; edit and delete **own** comments | ❌ | ✅ | ✅ |
| Edit own profile and change password | ❌ | ✅ | ✅ |
| Delete **any** comment | ❌ | ❌ | ✅ |
| Edit and delete **any** blog | ❌ | ❌ | ✅ |
| Feature a blog on the homepage | ❌ | ❌ | ✅ |
| Manage categories | ❌ | ❌ | ✅ |
| Manage users (change role, suspend) | ❌ | ❌ | ✅ |
| View platform stats and inquiries | ❌ | ❌ | ✅ |

---

## 5. Frontend Pages

### 5.1 Public Pages

| Page | Route | What it shows |
|---|---|---|
| Home | `/` | Hero section with search box, featured blogs, recent blogs, category pills |
| Blog Listing | `/blogs` | Search bar, category dropdown, tag filter, sort dropdown, blog grid, pagination, empty state |
| Blog Detail | `/blogs/:slug` | Cover image, title, author card, content, like and bookmark buttons, comments |
| Author Profile | `/authors/:id` | Author name, bio, social links, their published blogs |
| About and Contact | `/about`, `/contact` | Project info and a contact form that calls the inquiries API |
| Login | `/login` | Email and password form with error message |
| Register | `/register` | Name, email, password, confirm password |
| Not Found | `*` | 404 page |

### 5.2 Logged-in User Pages (ProtectedRoute)

| Page | Route | What it shows |
|---|---|---|
| Dashboard | `/dashboard` | Stat cards (total blogs, views, likes, drafts) and two tabs: Published and Drafts |
| Create Blog | `/blogs/create` | Title, excerpt, category, tags, cover image URL, content, Save Draft and Publish buttons |
| Edit Blog | `/blogs/edit/:id` | Same form, pre-filled |
| Bookmarks | `/bookmarks` | Saved blogs with a Remove button |
| Profile | `/profile` | Update name, bio, social links, avatar URL, and change password |

### 5.3 Admin Pages (AdminRoute, admin role only)

One `/admin` area with a side menu and these modules:

| Module | Route | Features |
|---|---|---|
| Overview | `/admin` | Cards: total users, published blogs, drafts, comments, new inquiries |
| Blogs | `/admin/blogs` | All blogs from all authors, filter by status, feature toggle, delete |
| Users | `/admin/users` | User table, change role, suspend or activate |
| Categories | `/admin/categories` | Category add, edit, delete |
| Inquiries | `/admin/inquiries` | Contact messages with status update |

---

## 6. Database Design (Mongoose Models)

Use `timestamps: true` on every model unless noted.

**1. User** (`models/User.js`)

- `name` String, required, 2 to 50 characters
- `email` String, required, unique, lowercase
- `password` String, required, min 6, `select: false`
- `role` String, enum `['user','admin']`, default `'user'`
- `avatar` String (image URL), default avatar URL
- `bio` String, max 250
- `socialLinks` Object with `github`, `twitter`, `linkedin`
- `isSuspended` Boolean, default `false`

**2. Category** (`models/Category.js`)

- `name` String, required, unique
- `slug` String, required, unique, lowercase
- `description` String, max 200

**3. Blog** (`models/Blog.js`)

- `title` String, required, 5 to 150 characters
- `slug` String, required, unique (generated from title)
- `excerpt` String, required, max 250
- `content` String, required
- `coverImage` String (image URL), default image
- `author` ObjectId, ref `User`, required
- `category` ObjectId, ref `Category`, required
- `tags` Array of String
- `status` String, enum `['draft','published']`, default `'draft'`
- `isFeatured` Boolean, default `false`
- `viewsCount` Number, default `0`
- `likesCount` Number, default `0`

**4. Comment** (`models/Comment.js`)

- `blog` ObjectId, ref `Blog`, required
- `author` ObjectId, ref `User`, required
- `content` String, required, 1 to 1000 characters

**5. Like** (`models/Like.js`)

- `blog` ObjectId, ref `Blog`, required
- `user` ObjectId, ref `User`, required
- Before creating a like, check with `Like.findOne({ blog, user })`. If it exists, return `400`.

**6. Bookmark** (`models/Bookmark.js`)

- `blog` ObjectId, ref `Blog`, required
- `user` ObjectId, ref `User`, required
- Same duplicate check as Like.

**7. ContactMessage** (`models/ContactMessage.js`)

- `name`, `email`, `subject`, `message` (all required Strings)
- `status` String, enum `['new','read','resolved']`, default `'new'`

---

## 7. REST API Specification (50 Endpoints)

### 7.1 Standard Response Format

```json
{
  "success": true,
  "message": "Blogs fetched successfully",
  "data": { },
  "meta": { "total": 32, "page": 1, "limit": 6, "totalPages": 6 }
}
```

For errors return `{ "success": false, "message": "..." }` with the correct status code: `200` OK, `201` Created, `400` Bad Request, `401` Not logged in, `403` Forbidden, `404` Not Found, `429` Too Many Requests, `500` Server Error.

All URLs start with `/api/v1`.

### 7.2 Endpoint Directory

| # | Group | Method | Endpoint | Access | Purpose |
|---|---|---|---|---|---|
| 1 | Health | GET | `/health` | Public | Server status, uptime and database state |
| 2 | Auth | POST | `/auth/register` | Public (rate limited) | Create account with hashed password |
| 3 | Auth | POST | `/auth/login` | Public (rate limited) | Verify credentials and return JWT |
| 4 | Auth | GET | `/auth/me` | Logged in | Get current user |
| 5 | Auth | PUT | `/auth/change-password` | Logged in | Verify old password and set a new one |
| 6 | Users | GET | `/users/profile` | Logged in | Get own profile |
| 7 | Users | PUT | `/users/profile` | Logged in | Update name, bio, avatar URL, social links |
| 8 | Users | GET | `/users/authors` | Public | List authors with their published blog count |
| 9 | Users | GET | `/users/:id` | Public | Public author profile |
| 10 | Users | GET | `/users/:id/blogs` | Public | Published blogs of one author |
| 11 | Blogs | GET | `/blogs` | Public | List published blogs with search, filter, sort, pagination |
| 12 | Blogs | GET | `/blogs/featured` | Public | Blogs where `isFeatured` is true |
| 13 | Blogs | GET | `/blogs/recent` | Public | 6 newest published blogs |
| 14 | Blogs | GET | `/blogs/slug/:slug` | Public | Single published blog by slug |
| 15 | Blogs | GET | `/blogs/:id` | Public | Single published blog by ID |
| 16 | Blogs | POST | `/blogs/:id/view` | Public | Increase `viewsCount` by 1 using `$inc` |
| 17 | Blog CRUD | POST | `/blogs` | Logged in | Create blog as draft or published |
| 18 | Blog CRUD | PUT | `/blogs/:id` | Owner or Admin | Update blog |
| 19 | Blog CRUD | DELETE | `/blogs/:id` | Owner or Admin | Delete blog and its comments, likes, bookmarks |
| 20 | Blog CRUD | PATCH | `/blogs/:id/publish` | Owner or Admin | Draft to published |
| 21 | Blog CRUD | PATCH | `/blogs/:id/unpublish` | Owner or Admin | Published to draft |
| 22 | Blog CRUD | GET | `/blogs/my/all` | Logged in | All own blogs (draft and published) |
| 23 | Blog CRUD | GET | `/blogs/my/drafts` | Logged in | Own drafts only |
| 24 | Blog CRUD | GET | `/blogs/my/stats` | Logged in | Own totals: blogs, drafts, views, likes |
| 25 | Comments | GET | `/blogs/:id/comments` | Public | Comments of a blog, newest first |
| 26 | Comments | POST | `/blogs/:id/comments` | Logged in | Add a comment |
| 27 | Comments | PUT | `/comments/:id` | Owner only | Edit own comment |
| 28 | Comments | DELETE | `/comments/:id` | Owner or Admin | Delete a comment |
| 29 | Likes | POST | `/blogs/:id/like` | Logged in | Like a blog (no duplicates) |
| 30 | Likes | DELETE | `/blogs/:id/like` | Logged in | Remove like |
| 31 | Likes | GET | `/blogs/:id/like-status` | Logged in | Has the current user liked this blog? |
| 32 | Bookmarks | GET | `/bookmarks` | Logged in | Own bookmarked blogs |
| 33 | Bookmarks | POST | `/bookmarks/:blogId` | Logged in | Add bookmark (no duplicates) |
| 34 | Bookmarks | DELETE | `/bookmarks/:blogId` | Logged in | Remove bookmark |
| 35 | Categories | GET | `/categories` | Public | All categories |
| 36 | Categories | GET | `/categories/:slug` | Public | One category by slug |
| 37 | Categories | POST | `/categories` | Admin only | Create category |
| 38 | Categories | PUT | `/categories/:id` | Admin only | Update category |
| 39 | Categories | DELETE | `/categories/:id` | Admin only | Delete category (blocked if blogs use it) |
| 40 | Tags | GET | `/tags` | Public | All unique tags using `Blog.distinct('tags')` |
| 41 | Admin | GET | `/admin/stats` | Admin only | Counts of users, blogs, drafts, comments, new inquiries |
| 42 | Admin | GET | `/admin/users` | Admin only | All users with role and status |
| 43 | Admin | PATCH | `/admin/users/:id/role` | Admin only | Change role to `user` or `admin` |
| 44 | Admin | PATCH | `/admin/users/:id/status` | Admin only | Suspend or activate a user |
| 45 | Admin | GET | `/admin/blogs` | Admin only | All blogs (all authors, all statuses) |
| 46 | Admin | PATCH | `/admin/blogs/:id/feature` | Admin only | Toggle `isFeatured` |
| 47 | Admin | DELETE | `/admin/blogs/:id` | Admin only | Force delete any blog |
| 48 | Inquiries | POST | `/inquiries` | Public (rate limited) | Submit contact form |
| 49 | Inquiries | GET | `/admin/inquiries` | Admin only | List all messages |
| 50 | Inquiries | PATCH | `/admin/inquiries/:id/status` | Admin only | Mark as `read` or `resolved` |

**Count check:** Health 1 + Auth 4 + Users 5 + Blogs 6 + Blog CRUD 8 + Comments 4 + Likes 3 + Bookmarks 3 + Categories 5 + Tags 1 + Admin 7 + Inquiries 3 = **50 routes**.

### 7.3 Important Route Order Rule

Express reads routes from top to bottom. In `blogRoutes.js`, define fixed paths **before** `/:id`, otherwise `/featured` will be treated as an `id`:

```js
router.get('/featured', getFeaturedBlogs);
router.get('/recent', getRecentBlogs);
router.get('/slug/:slug', getBlogBySlug);
router.get('/my/all', protect, getMyBlogs);   // fixed paths first
router.get('/:id', getBlogById);              // dynamic path last
```

### 7.4 Note About Drafts

`GET /blogs/:id` returns **published** blogs only. The Edit Blog page loads the draft from `GET /blogs/my/all` and picks the blog with the matching ID.

---

## 8. Security Requirements (Rate Limiting and RBAC)

### 8.1 Authentication Middleware (`authMiddleware.js`)

Read the `Authorization: Bearer <token>` header, verify the JWT, load the user from the database, and attach it to `req.user`. If the user does not exist or `isSuspended` is `true`, return `401` or `403`.

### 8.2 Role-Based Access Control (`roleMiddleware.js`)

```js
// Allows only the roles you pass in, e.g. authorizeRoles('admin')
const authorizeRoles = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ success: false, message: 'Access denied' });
  }
  next();
};

// Admin routes: login first, then check the role for every route in the file
router.use(protect, authorizeRoles('admin'));
```

**Ownership check** (used for update and delete of blogs and comments):

```js
// Only the owner or an admin may continue
if (blog.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
  return res.status(403).json({ success: false, message: 'You do not own this blog' });
}
```

### 8.3 Rate Limiting (`express-rate-limit`)

Apply it to **register, login and the contact form**, because these are the routes attackers and bots abuse most.

```js
const rateLimit = require('express-rate-limit');

// Max 10 attempts per IP in 15 minutes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { success: false, message: 'Too many attempts. Try again after 15 minutes.' },
});

router.post('/login', authLimiter, login);
```

Prove it works: send 11 wrong login requests in Postman and show that request 11 returns `429`.

### 8.4 Other Basics

- Hash passwords with bcrypt (minimum 10 salt rounds). Never store plain text.
- Keep `JWT_SECRET`, `MONGO_URI` and `PORT` in `.env`. Never push `.env` to GitHub.
- Never return the password field in any response.
- Check IDs with `mongoose.Types.ObjectId.isValid(id)` and return `400` for a bad ID.
- Allow only your frontend origin with `cors({ origin: process.env.CLIENT_URL })`.
- Validate required fields in controllers and return clear `400` messages.

---

## 9. Step-by-Step Milestone Roadmap

Finish and verify each milestone before starting the next.

### Milestone 1: Setup and Static UI

- Create `/client` (Vite React) and `/server` folders.
- Write CSS variables (colors, fonts, spacing) in `index.css`.
- Build Navbar, Footer and a BlogCard using dummy data.
- *Verify:* layout looks correct at 375px, 768px and 1280px.

### Milestone 2: React Router and Public Pages

- Install `react-router-dom`, create a `Layout` with `<Outlet />`.
- Build Home, Blog Listing, Blog Detail, Author Profile, About and Contact, and the 404 page with dummy data.
- *Verify:* every link changes the URL without a full page reload.

### Milestone 3: Express Server and MongoDB

- Install `express mongoose dotenv cors morgan`.
- Create `config/db.js`, the error handler, a 404 handler, and **Route 1** (`/health`).
- *Verify:* terminal shows "MongoDB Connected" and `/health` returns `200`.

### Milestone 4: Blog Read APIs and Frontend Integration

- Create `Category` and `Blog` models, and a `seed.js` script (5 categories, 10 blogs).
- Build routes 11 to 16, 35, 36 and 40.
- Create `services/api.js` in React; replace dummy data with real data; add `LoadingSpinner` and `ErrorMessage` components.
- *Verify:* add a blog in MongoDB Compass and see it appear on the Home page after refresh.

### Milestone 5: Authentication, Rate Limiting and Protected Routes

- Create the `User` model with a bcrypt pre-save hook.
- Build routes 2 to 5 and 6 to 10; add `authMiddleware`; add `authLimiter` to register and login.
- In React: `AuthContext`, `LoginPage`, `RegisterPage`, `ProtectedRoute`.
- *Verify:* the password in Compass starts with `$2b$`; the 11th wrong login returns `429`; Navbar shows the user name after login.

### Milestone 6: Blog Ownership and Author Dashboard

- Build routes 17 to 24 with the ownership check.
- In React: `DashboardPage` (Published and Drafts tabs), `CreateBlogPage`, `EditBlogPage`.
- *Verify:* User B cannot edit or delete User A's blog (`403`) and cannot see User A's drafts.

### Milestone 7: Likes, Comments and Bookmarks

- Create the `Like`, `Comment` and `Bookmark` models.
- Build routes 25 to 34. Increase or decrease `likesCount` with `$inc`.
- In React: `LikeButton`, `BookmarkButton`, `CommentSection`, `BookmarksPage`.
- *Verify:* liking twice does not create two documents; guests are asked to log in.

### Milestone 8: Search, Filter, Sort and Pagination

- Upgrade route 11 to accept `search`, `category`, `tag`, `sort` (`newest`, `oldest`, `mostViewed`, `mostLiked`), `page` and `limit`.
- Return `meta` with `total`, `page`, `limit`, `totalPages`.
- In React: search box, category dropdown, tag filter, sort dropdown, pagination buttons, empty state.
- *Verify:* with 15 blogs and `limit=5`, page 1 and page 2 show different blogs and Next is disabled on page 3.

### Milestone 9: Admin Dashboard (RBAC)

- Create `roleMiddleware` and the `ContactMessage` model.
- Build routes 37 to 39, 41 to 47 and 48 to 50.
- In React: `AdminRoute` (checks `user.role === 'admin'`) and the admin pages.
- *Verify:* a normal user opening `/admin` is redirected to Home; the same user calling an admin API in Postman gets `403`.

### Milestone 10: Final Testing and Documentation

- Add the CORS whitelist and confirm all validations.
- Build the Postman collection for all 50 routes and export it.
- Write a complete `README.md` with setup steps.
- *Optional bonus (+5 marks):* deploy to MongoDB Atlas, Render and Vercel.

---

## 10. Folder Structure

```
blogsphere/
├── README.md
├── .gitignore
├── server/
│   ├── .env.example
│   ├── package.json
│   ├── scripts/seed.js
│   └── src/
│       ├── server.js
│       ├── config/db.js
│       ├── models/        (User, Category, Blog, Comment, Like, Bookmark, ContactMessage)
│       ├── controllers/   (auth, user, blog, comment, like, bookmark, category, admin, inquiry)
│       ├── routes/        (same names as controllers)
│       ├── middleware/    (authMiddleware, roleMiddleware, rateLimiter, errorHandler)
│       └── utils/         (generateToken, slugify)
├── client/
│   ├── package.json
│   └── src/
│       ├── main.jsx, App.jsx
│       ├── styles/        (index.css, components.css)
│       ├── context/       AuthContext.jsx
│       ├── services/      api.js
│       ├── components/    (layout, common, blog, auth)
│       └── pages/         (Home, BlogListing, BlogDetail, AuthorProfile, AboutContact,
│                           Login, Register, Dashboard, CreateBlog, EditBlog,
│                           Bookmarks, Profile, AdminDashboard, NotFound)
└── docs/
    └── BlogSphere_Postman.json
```

---

## 11. Local Setup Guide

**Requirements:** Node.js 18+, npm, MongoDB Atlas account (or local MongoDB), Git, Postman.

**Step 1: Server environment file** (`server/.env`)

```
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/blogsphere
JWT_SECRET=choose_a_long_random_secret
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173
```

**Step 2: Run the server**

```bash
cd server
npm install
npm run seed    # adds sample categories and blogs
npm run dev     # http://localhost:5000
```

**Step 3: Run the client**

```bash
cd client
npm install
npm run dev     # http://localhost:5173
```

---

## 12. Postman Testing Sequence

Create a Postman **environment** with variables `baseUrl`, `token`, `blogId`, `categoryId`. Run requests in this order:

1. `GET /health` → expect `200`.
2. `POST /auth/register` (user A) → expect `201`.
3. `POST /auth/login` (user A) → copy the token into `{{token}}` → expect `200`.
4. `GET /auth/me` with `Bearer {{token}}` → expect user A. Try without a token → expect `401`.
5. `GET /categories` → copy one `_id` into `{{categoryId}}`.
6. `POST /blogs` with title, excerpt, content, `category: {{categoryId}}`, `status: draft` → expect `201`; save `blogId`.
7. `GET /blogs/my/drafts` → blog appears. `GET /blogs` (no token) → blog does **not** appear.
8. `PATCH /blogs/{{blogId}}/publish` → now it appears in `GET /blogs`.
9. `POST /blogs/{{blogId}}/like` twice → second call returns `400`.
10. `POST /blogs/{{blogId}}/comments`, then `PUT` and `DELETE` that comment.
11. `POST /bookmarks/{{blogId}}` → `GET /bookmarks` → `DELETE /bookmarks/{{blogId}}`.
12. Register and log in as **user B**; call `PUT /blogs/{{blogId}}` → expect `403`.
13. With user B's token call `GET /admin/stats` → expect `403`.
14. Promote a user to admin in Compass, log in again, call `GET /admin/stats` → expect `200`.
15. Call `POST /auth/login` with a wrong password 11 times → the 11th returns `429`.

Add a simple test script to each request, for example:

```js
pm.test('Status is 200', () => pm.response.to.have.status(200));
```

---

## 13. Evaluation Rubric (100 Marks)

| # | Category | Marks | What is checked |
|---|---|:---:|---|
| 1 | UI/UX and Components | 10 | Clean responsive layout, reusable components, loading and error states |
| 2 | Routing and Forms | 10 | React Router, client-side validation, error messages |
| 3 | Express API Structure | 15 | MVC structure, standard JSON response, central error handler, correct status codes |
| 4 | MongoDB and Mongoose | 10 | Schemas, validation, `ref` and `populate`, slug generation |
| 5 | Blog CRUD and Drafts | 15 | Full CRUD, draft vs published, ownership checks |
| 6 | Auth, RBAC and Rate Limiting | 20 | JWT, bcrypt, protected and admin routes in React and API, `429` on rate limit |
| 7 | Search and Pagination | 5 | Search, filter, sort, correct `meta` |
| 8 | Likes, Comments, Bookmarks | 5 | Working features without duplicates |
| 9 | Postman, Git and README | 10 | All 50 routes tested, clean commits, clear README |
| | **Total** | **100** | **Pass: 70+, Distinction: 90+** |

Bonus (+5): live deployment.

---

## 14. Final Submission Checklist

- [ ] Public GitHub repository with regular, meaningful commits (at least one per milestone).
- [ ] No `.env` file and no `node_modules` in the repository.
- [ ] `.env.example` and a complete `README.md` with setup steps.
- [ ] `npm run seed` works on an empty database.
- [ ] All **50 routes** work and return the standard JSON format.
- [ ] Postman collection exported to `/docs/BlogSphere_Postman.json`.
- [ ] Passwords are stored as bcrypt hashes.
- [ ] Rate limiting works on register, login and the contact form.
- [ ] A normal user cannot open `/admin` or call admin APIs.
- [ ] Guests cannot comment, like or bookmark.

### 5-Minute Demo Plan

1. Guest: browse, search, filter and read a blog.
2. Register, log in and open the dashboard.
3. Create a draft, then publish it.
4. Like, bookmark and comment.
5. Log in as admin: show stats, feature a blog, manage a user and a category.
6. Show the `429` rate-limit response in Postman.
