# 🏗️ Backend Integration Guide — MERN Stack

> **Artistry360** | React (Vite) → Node.js + Express + MongoDB
> Created: March 1, 2026 | For revision, study, and implementation reference.

---

## Table of Contents

1. [Architecture Overview](#1-architecture-overview)
2. [Frontend Infrastructure (Already Built)](#2-frontend-infrastructure-already-built)
3. [Backend Folder Structure (To Build)](#3-backend-folder-structure-to-build)
4. [MongoDB Schemas](#4-mongodb-schemas)
5. [Express API Routes](#5-express-api-routes)
6. [Step-by-Step Integration Workflow](#6-step-by-step-integration-workflow)
7. [Environment Variables](#7-environment-variables)
8. [Authentication Flow (JWT)](#8-authentication-flow-jwt)
9. [Connecting Frontend to Backend](#9-connecting-frontend-to-backend)
10. [Deployment Notes](#10-deployment-notes)

---

## 1. Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT (React + Vite)                │
│                                                             │
│  Pages ──→ Hooks (useFetch/useMutation) ──→ Services Layer  │
│                                                    │        │
│                                           apiClient.js      │
│                                           (Bearer Token)    │
└──────────────────────────────┬──────────────────────────────┘
                               │ HTTP (JSON)
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                    SERVER (Node.js + Express)                │
│                                                             │
│  Routes ──→ Controllers ──→ Services ──→ Models (Mongoose)  │
│    │                                         │              │
│  Middleware                              MongoDB Atlas       │
│  (auth, validation,                                         │
│   error handling)                                           │
└─────────────────────────────────────────────────────────────┘
```

**Data flow:**

1. User interacts with a React component
2. Component calls a **custom hook** (`useFetch` or `useMutation`)
3. Hook calls a **service function** (e.g., `getAllTalent()`)
4. Service function calls **`apiClient.js`** which adds the auth token and makes the `fetch()`
5. Express receives the request, runs through **middleware** (auth, validation)
6. **Controller** processes the business logic
7. **Mongoose model** queries MongoDB
8. Response flows back up the chain

---

## 2. Frontend Infrastructure (Already Built)

These files are already in your project. You do NOT need to create them again.

### Services Layer (`src/services/`)

| File                | Endpoints                                                                                                                    | Purpose                                                                                        |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `apiClient.js`      | —                                                                                                                            | Centralized `fetch()` wrapper. Injects `Bearer` token, handles 401 redirect, normalizes errors |
| `authService.js`    | `/auth/login`, `/auth/signup`, `/auth/forgot-password`, `/auth/me`                                                           | Authentication operations                                                                      |
| `talentService.js`  | `/talent`, `/talent/:id`                                                                                                     | CRUD for talent profiles                                                                       |
| `newsService.js`    | `/news`, `/news/:id`                                                                                                         | CRUD for news & events articles                                                                |
| `galleryService.js` | `/gallery`, `/gallery/:id`, `/gallery/:id/toggle-visibility`                                                                 | CRUD for gallery + visibility toggle                                                           |
| `votingService.js`  | `/voting/campaigns`, `/voting/campaigns/:id/leaderboard`, `/voting/campaigns/:id/vote`, `/voting/campaigns/:id/premium-vote` | Campaign CRUD + voting actions                                                                 |
| `contactService.js` | `/contact`, `/contact/partner-inquiry`                                                                                       | Contact form + partner inquiries                                                               |

### Auth & Hooks

| File                                | Purpose                                                                      |
| ----------------------------------- | ---------------------------------------------------------------------------- |
| `src/context/AuthContext.jsx`       | Provides `{ user, isAuthenticated, isLoading, login, logout }` to entire app |
| `src/components/ProtectedRoute.jsx` | Redirects to `/login` if not authenticated, supports role-based access       |
| `src/hooks/useApi.js`               | `useFetch(fn, deps)` for GET requests, `useMutation(fn)` for POST/PUT/DELETE |

### How `apiClient.js` Works

```javascript
// Every request automatically:
// 1. Prepends VITE_API_BASE_URL (default: http://localhost:5000/api)
// 2. Adds "Authorization: Bearer <token>" from localStorage
// 3. Handles 401 → clears token → redirects to /login
// 4. Parses JSON response
// 5. Throws normalized Error on failure

const response = await apiClient("/talent", {
  method: "POST",
  body: JSON.stringify({ firstName: "John", lastName: "Doe" }),
});
```

---

## 3. Backend Folder Structure (To Build)

```
server/
├── config/
│   └── db.js                  ← MongoDB connection (mongoose.connect)
├── middleware/
│   ├── authMiddleware.js      ← JWT verification middleware
│   ├── errorHandler.js        ← Global error handler
│   └── validateRequest.js     ← Request body validation (Joi or express-validator)
├── models/
│   ├── User.js                ← User schema (admin accounts)
│   ├── Talent.js              ← Talent profile schema
│   ├── NewsArticle.js         ← News & events schema
│   ├── GalleryImage.js        ← Gallery image schema
│   ├── VotingCampaign.js      ← Voting campaign schema
│   ├── Vote.js                ← Individual vote records
│   └── ContactInquiry.js      ← Contact form submissions
├── routes/
│   ├── authRoutes.js
│   ├── talentRoutes.js
│   ├── newsRoutes.js
│   ├── galleryRoutes.js
│   ├── votingRoutes.js
│   └── contactRoutes.js
├── controllers/
│   ├── authController.js
│   ├── talentController.js
│   ├── newsController.js
│   ├── galleryController.js
│   ├── votingController.js
│   └── contactController.js
├── utils/
│   └── generateToken.js       ← JWT token generation helper
├── .env                        ← Environment variables (NEVER commit this)
├── server.js                   ← Entry point (Express app setup)
└── package.json
```

---

## 4. MongoDB Schemas

### User (Admin)

```javascript
// models/User.js
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true, minlength: 6 },
    role: { type: String, enum: ["admin", "editor"], default: "editor" },
    avatar: { type: String, default: "" },
  },
  { timestamps: true },
);

// Hash password before saving
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("User", userSchema);
```

### Talent Profile

```javascript
// models/Talent.js
const talentSchema = new mongoose.Schema(
  {
    talentId: { type: String, required: true, unique: true }, // e.g., "T-001"
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    publicName: { type: String },
    email: { type: String },
    phone: { type: String },
    category: {
      type: String,
      enum: ["Actor", "Model", "Dancer", "Singer", "Multi"],
      default: "Actor",
    },
    dateOfBirth: { type: Date },
    bio: { type: String },
    profileImg: { type: String, default: "" },
    skills: [{ type: String }],
    status: {
      type: String,
      enum: ["Active", "Inactive", "Pending"],
      default: "Active",
    },
    socialLinks: {
      instagram: String,
      twitter: String,
      tiktok: String,
    },
  },
  { timestamps: true },
);
```

### News Article

```javascript
// models/NewsArticle.js
const newsArticleSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    excerpt: { type: String, required: true },
    content: { type: String }, // Full article body (rich text)
    category: {
      type: String,
      enum: ["Event", "Announcement", "Blog", "News"],
      default: "Blog",
    },
    image: { type: String, default: "" },
    status: { type: String, enum: ["Published", "Draft"], default: "Draft" },
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);
```

### Gallery Image

```javascript
// models/GalleryImage.js
const galleryImageSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    src: { type: String, required: true }, // Image URL
    category: { type: String },
    visibility: {
      type: String,
      enum: ["Visible", "Hidden"],
      default: "Visible",
    },
    tags: [{ type: String }],
  },
  { timestamps: true },
);
```

### Voting Campaign

```javascript
// models/VotingCampaign.js
const votingCampaignSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    image: { type: String, default: "" },
    startDate: { type: Date, default: Date.now },
    endDate: { type: Date, required: true },
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: "Talent" }],
    status: {
      type: String,
      enum: ["Active", "Ended", "Upcoming"],
      default: "Active",
    },
  },
  { timestamps: true },
);
```

### Vote

```javascript
// models/Vote.js
const voteSchema = new mongoose.Schema(
  {
    campaign: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "VotingCampaign",
      required: true,
    },
    talent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Talent",
      required: true,
    },
    voterIp: { type: String }, // For free vote rate-limiting
    voteCount: { type: Number, default: 1 }, // 1 for free, 10/50/150 for premium
    type: { type: String, enum: ["free", "premium"], default: "free" },
    tier: {
      type: String,
      enum: ["supporter", "superfan", "executive"],
      default: "supporter",
    },
  },
  { timestamps: true },
);
```

### Contact Inquiry

```javascript
// models/ContactInquiry.js
const contactInquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    subject: { type: String },
    message: { type: String, required: true },
    type: {
      type: String,
      enum: ["general", "partner-inquiry"],
      default: "general",
    },
    role: { type: String }, // For partner inquiries: "mentor", "equipper", "ally"
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true },
);
```

---

## 5. Express API Routes

### Auth Routes

```javascript
// routes/authRoutes.js
router.post("/auth/signup", authController.signup);
router.post("/auth/login", authController.login);
router.post("/auth/forgot-password", authController.forgotPassword);
router.get("/auth/me", protect, authController.getMe);
```

### Talent Routes

```javascript
// routes/talentRoutes.js
router.get("/talent", talentController.getAll); // Public
router.get("/talent/:id", talentController.getById); // Public
router.post("/talent", protect, talentController.create); // Admin
router.put("/talent/:id", protect, talentController.update); // Admin
router.delete("/talent/:id", protect, talentController.delete); // Admin
```

### News Routes

```javascript
// routes/newsRoutes.js
router.get("/news", newsController.getAll); // Public (Published only)
router.get("/news/:id", newsController.getById); // Public
router.post("/news", protect, newsController.create); // Admin
router.put("/news/:id", protect, newsController.update); // Admin
router.delete("/news/:id", protect, newsController.delete); // Admin
```

### Gallery Routes

```javascript
// routes/galleryRoutes.js
router.get("/gallery", galleryController.getAll); // Public (Visible only)
router.post("/gallery", protect, galleryController.create);
router.put("/gallery/:id", protect, galleryController.update);
router.delete("/gallery/:id", protect, galleryController.delete);
router.patch(
  "/gallery/:id/toggle-visibility",
  protect,
  galleryController.toggleVisibility,
);
```

### Voting Routes

```javascript
// routes/votingRoutes.js
router.get("/voting/campaigns", votingController.getAllCampaigns);
router.get("/voting/campaigns/:id", votingController.getCampaignById);
router.get(
  "/voting/campaigns/:id/leaderboard",
  votingController.getLeaderboard,
);
router.post("/voting/campaigns", protect, votingController.createCampaign);
router.put("/voting/campaigns/:id", protect, votingController.updateCampaign);
router.delete(
  "/voting/campaigns/:id",
  protect,
  votingController.deleteCampaign,
);
router.post("/voting/campaigns/:id/vote", votingController.castFreeVote);
router.post(
  "/voting/campaigns/:id/premium-vote",
  votingController.purchasePremiumVotes,
);
```

### Contact Routes

```javascript
// routes/contactRoutes.js
router.post("/contact", contactController.submitForm);
router.post("/contact/partner-inquiry", contactController.submitPartnerInquiry);
router.get("/contact", protect, contactController.getAll); // Admin
```

---

## 6. Step-by-Step Integration Workflow

### Phase 1: Server Setup

```bash
# 1. Create server directory
mkdir server && cd server

# 2. Initialize Node project
npm init -y

# 3. Install dependencies
npm install express mongoose dotenv cors bcryptjs jsonwebtoken

# 4. Install dev dependencies
npm install -D nodemon
```

### Phase 2: Create `server.js`

```javascript
// server/server.js
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const app = express();

// Middleware
app.use(cors({ origin: "http://localhost:5174" })); // Your Vite dev server
app.use(express.json());

// Connect to MongoDB
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.error("❌ MongoDB Error:", err));

// Routes
app.use("/api", require("./routes/authRoutes"));
app.use("/api", require("./routes/talentRoutes"));
app.use("/api", require("./routes/newsRoutes"));
app.use("/api", require("./routes/galleryRoutes"));
app.use("/api", require("./routes/votingRoutes"));
app.use("/api", require("./routes/contactRoutes"));

// Global Error Handler
app.use(require("./middleware/errorHandler"));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
```

### Phase 3: Auth Middleware (JWT)

```javascript
// middleware/authMiddleware.js
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization?.startsWith("Bearer")) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    return res.status(401).json({ message: "Not authorized, no token" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select("-password");
    next();
  } catch (error) {
    return res.status(401).json({ message: "Not authorized, token failed" });
  }
};

module.exports = { protect };
```

### Phase 4: Example Controller

```javascript
// controllers/talentController.js
const Talent = require("../models/Talent");

exports.getAll = async (req, res, next) => {
  try {
    const talent = await Talent.find({ status: "Active" }).sort({
      createdAt: -1,
    });
    res.json(talent);
  } catch (error) {
    next(error);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const talent = await Talent.findById(req.params.id);
    if (!talent) return res.status(404).json({ message: "Talent not found" });
    res.json(talent);
  } catch (error) {
    next(error);
  }
};

exports.create = async (req, res, next) => {
  try {
    const talent = await Talent.create(req.body);
    res.status(201).json(talent);
  } catch (error) {
    next(error);
  }
};

exports.update = async (req, res, next) => {
  try {
    const talent = await Talent.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (!talent) return res.status(404).json({ message: "Talent not found" });
    res.json(talent);
  } catch (error) {
    next(error);
  }
};

exports.delete = async (req, res, next) => {
  try {
    const talent = await Talent.findByIdAndDelete(req.params.id);
    if (!talent) return res.status(404).json({ message: "Talent not found" });
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};
```

### Phase 5: Wire Up Frontend

```jsx
// BEFORE (mock data — current state)
import { talentData } from "./talentData";
const [talent, setTalent] = useState(talentData);

// AFTER (real API — when backend is ready)
import { getAllTalent, deleteTalent } from "../../services/talentService";
import { useFetch, useMutation } from "../../hooks/useApi";

const ManageTalent = () => {
  const { data: talent, isLoading, error, refetch } = useFetch(getAllTalent);
  const { mutate: removeTalent } = useMutation(deleteTalent);

  const handleDelete = async (id) => {
    await removeTalent(id);
    refetch(); // Refresh the list
  };

  if (isLoading) return <LoadingSpinner />;
  if (error) return <ErrorState message={error} />;

  return (
    // ... your existing JSX, just use `talent` from useFetch
  );
};
```

### Phase 6: Protect Admin Routes

```jsx
// In App.jsx — wrap admin routes with ProtectedRoute
import ProtectedRoute from "./components/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";

// In main.jsx:
<AuthProvider>
  <App />
</AuthProvider>

// In App.jsx routes:
<Route
  path="/admin"
  element={
    <ProtectedRoute requiredRole="admin">
      <AdminLayout />
    </ProtectedRoute>
  }
>
  <Route index element={<DashboardHome />} />
  <Route path="talent" element={<ManageTalent />} />
  {/* ... */}
</Route>
```

---

## 7. Environment Variables

### Frontend (`.env` in project root)

```env
# .env (Vite — must prefix with VITE_)
VITE_API_BASE_URL=http://localhost:5000/api
```

### Backend (`.env` in server/)

```env
# server/.env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/artistry360?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_key_here_change_this_in_production
JWT_EXPIRE=30d
NODE_ENV=development
```

> ⚠️ **NEVER commit `.env` files to Git.** Add them to `.gitignore`.

---

## 8. Authentication Flow (JWT)

```
┌─────────────┐         ┌──────────────────┐         ┌──────────────┐
│  Login Form  │────────→│  POST /auth/login│────────→│   MongoDB    │
│  (React)     │         │  (Express)       │         │  User.find() │
└─────────────┘         └──────────────────┘         └──────────────┘
                               │                            │
                               │  ← { token, user }        │
                               │  (JWT signed with          │
                               │   JWT_SECRET)              │
                               ▼                            │
┌─────────────┐         ┌──────────────────┐               │
│  localStorage│←────────│  AuthContext      │               │
│  auth_token  │         │  login(token,     │               │
│              │         │        userData)  │               │
└─────────────┘         └──────────────────┘               │
       │                                                    │
       │  (On every subsequent request)                     │
       ▼                                                    │
┌─────────────┐         ┌──────────────────┐               │
│  apiClient   │────────→│  authMiddleware   │               │
│  adds Bearer │         │  jwt.verify()     │──────────────┘
│  header      │         │  req.user = ...   │
└─────────────┘         └──────────────────┘
```

**Login Controller Example:**

```javascript
// controllers/authController.js
const jwt = require("jsonwebtoken");
const User = require("../models/User");

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // 1. Find user by email
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    // 2. Compare passwords
    const isMatch = await user.matchPassword(password);
    if (!isMatch)
      return res.status(401).json({ message: "Invalid credentials" });

    // 3. Generate JWT
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRE,
    });

    // 4. Return token + user data (without password)
    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    next(error);
  }
};
```

---

## 9. Connecting Frontend to Backend

### Mapping: Frontend Data Files → Backend Endpoints

| Current Mock Data File                                      | Replace With                          | Service Function        |
| ----------------------------------------------------------- | ------------------------------------- | ----------------------- |
| `src/Pages/5.Profiles/ProfilesData.js`                      | `GET /api/talent`                     | `getAllTalent()`        |
| `src/Pages/0.Auth/AdminDashboard/Talent/talentData.js`      | `GET /api/talent`                     | `getAllTalent()`        |
| `src/Pages/0.Auth/AdminDashboard/News/newsData.js`          | `GET /api/news`                       | `getAllNews()`          |
| `src/Pages/2.Home/newsAndEventsdata.js`                     | `GET /api/news?status=Published`      | `getAllNews()`          |
| `src/Pages/0.Auth/AdminDashboard/Gallery/galleryData.js`    | `GET /api/gallery`                    | `getAllGalleryImages()` |
| `src/Pages/6.Gallery/GalleryData.js`                        | `GET /api/gallery?visibility=Visible` | `getAllGalleryImages()` |
| `src/Pages/0.Auth/AdminDashboard/Voting/votingData.js`      | `GET /api/voting/campaigns`           | `getAllCampaigns()`     |
| `src/Pages/8.Voting/1.VotingEventsList.jsx` (hardcoded)     | `GET /api/voting/campaigns`           | `getAllCampaigns()`     |
| `src/Pages/8.Voting/2.VotingCampaignDetail.jsx` (hardcoded) | `GET /api/voting/campaigns/:id`       | `getCampaignById()`     |

### Quick Swap Template

```jsx
// Step 1: Replace imports
// ❌ import { talentData } from "./talentData";
// ✅ import { getAllTalent } from "../../services/talentService";
// ✅ import { useFetch } from "../../hooks/useApi";

// Step 2: Replace useState with useFetch
// ❌ const [data, setData] = useState(talentData);
// ✅ const { data, isLoading, error, refetch } = useFetch(getAllTalent);

// Step 3: Add loading/error states in JSX
// {isLoading && <Spinner />}
// {error && <ErrorMessage text={error} />}
// {data && <YourExistingList data={data} />}
```

---

## 10. Deployment Notes

### Development (Two Terminals)

```bash
# Terminal 1 — Frontend
cd the_artistry360_2024
npm run dev -- --port 5174

# Terminal 2 — Backend
cd server
npx nodemon server.js
```

### Production

| Component | Platform                  | Notes                                         |
| --------- | ------------------------- | --------------------------------------------- |
| Frontend  | **Netlify** or **Vercel** | Already has `_redirects` file for SPA routing |
| Backend   | **Render** or **Railway** | Set env vars in dashboard                     |
| Database  | **MongoDB Atlas**         | Free tier (M0) is sufficient to start         |

### CORS Config for Production

```javascript
// In server.js, update CORS origin:
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5174",
    credentials: true,
  }),
);
```

### Key Dependencies to Install

```bash
# Backend
npm install express mongoose dotenv cors bcryptjs jsonwebtoken
npm install -D nodemon

# Optional but recommended
npm install express-validator   # Input validation
npm install multer              # File uploads (profile images, gallery)
npm install cloudinary          # Cloud image storage
npm install helmet              # Security headers
npm install morgan              # HTTP request logging
npm install express-rate-limit  # Rate limiting for voting endpoints
```

---

## Quick Reference: NPM Scripts

Add to `server/package.json`:

```json
{
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js",
    "seed": "node seeder.js"
  }
}
```

---

> 📌 **Next Step:** Create the `server/` directory parallel to your React project and start with Phase 1 (Server Setup) and Phase 2 (server.js). The frontend is 100% ready to connect — just swap mock data imports for `useFetch()` calls.
