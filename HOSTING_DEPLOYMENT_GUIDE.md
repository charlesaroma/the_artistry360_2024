# 🚀 Hosting & Deployment Guide — Artistry360

> Step-by-step instructions for setting up MongoDB Atlas, hosting the backend server,
> and deploying the full MERN stack for **development**, **staging**, and **production**.

---

## Table of Contents

1. [MongoDB Atlas Setup](#1-mongodb-atlas-setup)
2. [Development Environment](#2-development-environment)
3. [Backend Hosting (Render)](#3-backend-hosting-render)
4. [Frontend Hosting (Netlify)](#4-frontend-hosting-netlify)
5. [Connecting Everything](#5-connecting-everything)
6. [Custom Domain Setup](#6-custom-domain-setup)
7. [Security Checklist](#7-security-checklist)
8. [Cost Summary](#8-cost-summary)

---

## 1. MongoDB Atlas Setup

### Step 1: Create Account

1. Go to **[mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)**
2. Click **"Try Free"** → Sign up with Google or email
3. Choose plan: **M0 (Free Forever)** — 512MB storage, sufficient to start

### Step 2: Create a Cluster

1. Click **"Build a Database"**
2. Select **M0 Free Tier**
3. Choose cloud provider: **AWS**
4. Choose region closest to your users (e.g., **eu-west-1** for East Africa, or **us-east-1** for general)
5. Name your cluster: `Artistry360-Cluster`
6. Click **"Create Deployment"**

### Step 3: Create Database User

1. Under **Database Access** → Click **"Add New Database User"**
2. Authentication method: **Password**
3. Enter username: `artistry360_admin`
4. Generate a strong password → **COPY AND SAVE IT** (you'll need it for `.env`)
5. Database User Privileges: **Atlas Admin** (or "Read and Write to any database")
6. Click **"Add User"**

### Step 4: Whitelist IP Addresses

1. Under **Network Access** → Click **"Add IP Address"**

   | Environment     | IP to add                                            |
   | --------------- | ---------------------------------------------------- |
   | **Development** | Click **"Add My Current IP"** (your home IP)         |
   | **Production**  | Click **"Allow Access from Anywhere"** → `0.0.0.0/0` |

   > ⚠️ For production, using `0.0.0.0/0` is acceptable because Atlas enforces auth.
   > For maximum security, use your hosting provider's static IPs instead.

2. Click **"Confirm"**

### Step 5: Get Your Connection String

1. Go to **Database** → Click **"Connect"** on your cluster
2. Choose **"Drivers"**
3. Select **Node.js**, version **6.0 or later**
4. Copy the connection string. It looks like:

```
mongodb+srv://artistry360_admin:<password>@artistry360-cluster.xxxxx.mongodb.net/?retryWrites=true&w=majority
```

5. Replace `<password>` with your actual password
6. Add your database name before the `?`:

```
mongodb+srv://artistry360_admin:YOUR_PASSWORD@artistry360-cluster.xxxxx.mongodb.net/artistry360_db?retryWrites=true&w=majority
```

### Step 6: Create Two Databases

In Atlas dashboard → **Browse Collections** → **Create Database**:

| Database Name     | Purpose               |
| ----------------- | --------------------- |
| `artistry360_dev` | Development / testing |
| `artistry360_db`  | Production            |

> 💡 Use differ database names in your `.env` files to keep dev and prod data completely separate.

---

## 2. Development Environment

### Folder Structure

```
my-projects/
├── the_artistry360_2024/     ← Your React frontend (already exists)
│   ├── .env                  ← Frontend env vars
│   └── ...
└── server/                   ← Your Express backend (to create)
    ├── .env                  ← Backend env vars
    └── ...
```

### Backend `.env` (Development)

```env
# server/.env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://artistry360_admin:YOUR_PASSWORD@artistry360-cluster.xxxxx.mongodb.net/artistry360_dev?retryWrites=true&w=majority
JWT_SECRET=dev_secret_key_change_in_production_12345
JWT_EXPIRE=30d
CLIENT_URL=http://localhost:5174
```

### Frontend `.env` (Development)

```env
# the_artistry360_2024/.env
VITE_API_BASE_URL=http://localhost:5000/api
```

### Running Locally

```bash
# Terminal 1 — Backend
cd server
npm run dev
# Output: ✅ MongoDB Connected
#         🚀 Server running on port 5000

# Terminal 2 — Frontend
cd the_artistry360_2024
npm run dev -- --port 5174
# Output: VITE ready at http://localhost:5174
```

---

## 3. Backend Hosting (Render)

### Why Render?

- Free tier available (spins down after 15min inactivity)
- Auto-deploys from GitHub
- Easy environment variables
- No credit card required to start

### Step 1: Push Server to GitHub

```bash
# From your server/ directory
cd server
git init
git add .
git commit -m "Initial server setup"

# Create a repo on GitHub called "artistry360-server"
git remote add origin https://github.com/YOUR_USERNAME/artistry360-server.git
git branch -M main
git push -u origin main
```

> ⚠️ Make sure `.env` is in your `.gitignore` before pushing!

### Step 2: Create Render Account

1. Go to **[render.com](https://render.com)**
2. Sign up with **GitHub** (this allows auto-deploy from repos)

### Step 3: Create a Web Service

1. Click **"New +"** → **"Web Service"**
2. Connect your GitHub repo: `artistry360-server`
3. Configure:

   | Setting           | Value                                 |
   | ----------------- | ------------------------------------- |
   | **Name**          | `artistry360-api`                     |
   | **Region**        | Choose closest to your users          |
   | **Branch**        | `main`                                |
   | **Runtime**       | `Node`                                |
   | **Build Command** | `npm install`                         |
   | **Start Command** | `node server.js`                      |
   | **Instance Type** | Free (or Starter $7/mo for always-on) |

4. Click **"Create Web Service"**

### Step 4: Add Environment Variables

In Render dashboard → Your service → **"Environment"** tab:

| Key          | Value                                                                                                           |
| ------------ | --------------------------------------------------------------------------------------------------------------- |
| `NODE_ENV`   | `production`                                                                                                    |
| `MONGO_URI`  | `mongodb+srv://artistry360_admin:PASSWORD@cluster.xxxxx.mongodb.net/artistry360_db?retryWrites=true&w=majority` |
| `JWT_SECRET` | Generate a strong random string (32+ characters)                                                                |
| `JWT_EXPIRE` | `30d`                                                                                                           |
| `CLIENT_URL` | `https://artistry360.netlify.app` (your Netlify URL)                                                            |
| `PORT`       | `10000` (Render uses this by default)                                                                           |

> 💡 Generate a strong JWT_SECRET:
>
> ```bash
> node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
> ```

### Step 5: Note Your API URL

After deploy, Render gives you a URL like:

```
https://artistry360-api.onrender.com
```

This is your production `VITE_API_BASE_URL`.

### Render Free Tier Limitations

| Limitation                      | Impact                                | Workaround                               |
| ------------------------------- | ------------------------------------- | ---------------------------------------- |
| **Spins down after 15min idle** | First request takes ~30s (cold start) | Upgrade to Starter ($7/mo) for always-on |
| **750 free hours/month**        | Enough for one service running 24/7   | Monitor usage in dashboard               |
| **No persistent disk**          | Don't store uploaded files on server  | Use Cloudinary for images                |

---

## 4. Frontend Hosting (Netlify)

### Step 1: Push Frontend to GitHub

```bash
cd the_artistry360_2024
# Make sure your repo is up to date
git add .
git commit -m "Ready for deployment"
git push origin main
```

### Step 2: Create Netlify Account

1. Go to **[netlify.com](https://www.netlify.com)**
2. Sign up with **GitHub**

### Step 3: Deploy

1. Click **"Add new site"** → **"Import an existing project"**
2. Choose **GitHub** → Select your repo: `the_artistry360_2024`
3. Configure:

   | Setting               | Value           |
   | --------------------- | --------------- |
   | **Branch**            | `main`          |
   | **Build command**     | `npm run build` |
   | **Publish directory** | `dist`          |

4. Click **"Deploy site"**

### Step 4: Add Environment Variables

In Netlify dashboard → **Site configuration** → **Environment variables**:

| Key                 | Value                                      |
| ------------------- | ------------------------------------------ |
| `VITE_API_BASE_URL` | `https://artistry360-api.onrender.com/api` |

> ⚠️ After adding env vars, you must **retrigger a deploy** for them to take effect.
> Go to **Deploys** → **Trigger deploy** → **Deploy site**.

### Step 5: SPA Routing Fix

You already have a `public/_redirects` file. Verify it contains:

```
/*    /index.html   200
```

This ensures React Router handles all routes instead of Netlify returning 404s.

---

## 5. Connecting Everything

### The Full Pipeline

```
┌────────────────────────┐     HTTPS      ┌──────────────────────┐     TCP/SSL    ┌────────────────────┐
│   Netlify              │ ──────────────→ │   Render             │ ─────────────→ │  MongoDB Atlas     │
│   artistry360.         │                 │   artistry360-api.   │                │  artistry360_db    │
│   netlify.app          │                 │   onrender.com       │                │                    │
│                        │                 │                      │                │                    │
│   React + Vite         │   JSON API      │   Express + Node.js  │   Mongoose     │   Collections:     │
│   (Static files)       │   /api/*        │   (Web service)      │   queries      │   users            │
│                        │                 │                      │                │   talents          │
└────────────────────────┘                 └──────────────────────┘                │   newsarticles     │
                                                                                  │   galleryimages    │
                                                                                  │   votingcampaigns  │
                                                                                  │   votes            │
                                                                                  │   contactinquiries │
                                                                                  └────────────────────┘
```

### Environment Matrix

| Variable             | Local Dev                   | Production                                 |
| -------------------- | --------------------------- | ------------------------------------------ |
| `VITE_API_BASE_URL`  | `http://localhost:5000/api` | `https://artistry360-api.onrender.com/api` |
| `MONGO_URI` database | `artistry360_dev`           | `artistry360_db`                           |
| `CLIENT_URL` (CORS)  | `http://localhost:5174`     | `https://artistry360.netlify.app`          |
| `NODE_ENV`           | `development`               | `production`                               |
| `JWT_SECRET`         | Any dev string              | Strong random 32+ char string              |

---

## 6. Custom Domain Setup

### For Frontend (Netlify)

1. Buy a domain (e.g., `artistry360.com`) from **Namecheap**, **GoDaddy**, or **Google Domains**
2. In Netlify: **Domain management** → **Add custom domain** → Enter `artistry360.com`
3. Netlify will show you DNS records to add:

   | Type  | Name  | Value                               |
   | ----- | ----- | ----------------------------------- |
   | CNAME | `www` | `your-site-name.netlify.app`        |
   | A     | `@`   | `75.2.60.5` (Netlify load balancer) |

4. Add these in your domain registrar's DNS panel
5. Enable **HTTPS** in Netlify (automatic with Let's Encrypt)

### For Backend (Render)

1. In Render: **Settings** → **Custom Domains** → Add `api.artistry360.com`
2. Add DNS record at your registrar:

   | Type  | Name  | Value                          |
   | ----- | ----- | ------------------------------ |
   | CNAME | `api` | `artistry360-api.onrender.com` |

3. Update frontend env: `VITE_API_BASE_URL=https://api.artistry360.com/api`

---

## 7. Security Checklist

### Before Going Live

- [ ] **`.env` is in `.gitignore`** — Never commit secrets
- [ ] **JWT_SECRET is strong** — Use `crypto.randomBytes(32)` (not "mysecret123")
- [ ] **CORS is locked down** — Only allow your frontend domain, not `*`
- [ ] **Rate limiting** — Add `express-rate-limit` on voting and auth endpoints
- [ ] **Input validation** — Sanitize all inputs with `express-validator`
- [ ] **Helmet middleware** — `npm install helmet` → `app.use(helmet())` for security headers
- [ ] **MongoDB user permissions** — Use "readWrite" not "Atlas Admin" for production
- [ ] **HTTPS everywhere** — Both Netlify and Render provide this automatically
- [ ] **Password hashing** — Using `bcryptjs` (already in the schemas)
- [ ] **Error messages** — Don't leak stack traces in production (use error handler middleware)

### Express Security Setup

```javascript
// In server.js (production)
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

app.use(helmet());

// Rate limit: 100 requests per 15 minutes per IP
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { error: "Too many requests, please try again later." },
});
app.use("/api/", limiter);

// Stricter limit for auth routes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
});
app.use("/api/auth/", authLimiter);
```

---

## 8. Cost Summary

### Free Tier (Starting Out)

| Service           | Plan    | Monthly Cost | Limits                                      |
| ----------------- | ------- | ------------ | ------------------------------------------- |
| **MongoDB Atlas** | M0 Free | $0           | 512MB storage, shared cluster               |
| **Render**        | Free    | $0           | 750 hrs/month, cold starts after 15min idle |
| **Netlify**       | Free    | $0           | 100GB bandwidth, 300 build min/month        |
| **Total**         |         | **$0/month** |                                             |

### Recommended Upgrade Path (When You Get Users)

| Service             | Plan          | Monthly Cost   | Why Upgrade                                |
| ------------------- | ------------- | -------------- | ------------------------------------------ |
| **MongoDB Atlas**   | M10 Dedicated | $57            | 10GB, no shared resources, auto-scaling    |
| **Render**          | Starter       | $7             | Always-on (no cold starts)                 |
| **Netlify**         | Pro           | $19            | More bandwidth, analytics, forms           |
| **Custom Domain**   | —             | ~$12/year      | Professional branding                      |
| **Cloudinary**      | Free → Plus   | $0–$89         | Image hosting for profiles/gallery         |
| **Total (starter)** |               | **~$7/month**  | Just Render Starter eliminates cold starts |
| **Total (growth)**  |               | **~$83/month** | Full production-grade infrastructure       |

---

> 📌 **TL;DR Order of Operations:**
>
> 1. Create MongoDB Atlas account + cluster + database user
> 2. Build & test backend locally with `artistry360_dev` database
> 3. Push backend to GitHub → deploy on Render with `artistry360_db` database
> 4. Update frontend `.env` with Render URL → deploy frontend on Netlify
> 5. Test the full pipeline end-to-end
> 6. (Optional) Add custom domain + SSL
