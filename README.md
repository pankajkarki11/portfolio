# Portfolio Project - Complete Beginner Guide

This guide will take you from ZERO knowledge to having your portfolio live on the internet - completely FREE.

---

## Prerequisites (Install These First)

### 1. Install Node.js (Required for Frontend)
1. Go to: https://nodejs.org
2. Download the **LTS** version (left side, recommended)
3. Run the installer
4. To verify: Open terminal/command prompt and type:
   ```
   node --version
   ```
   You should see a number like `v20.x.x`

### 2. Install Git
1. Go to: https://git-scm.com
2. Download for Windows
3. During install, select "Use Visual Studio Code as Git's default editor"
4. To verify: Type `git --version`

### 3. Install Go (Required for Backend)
1. Go to: https://go.dev/dl/
2. Download and install for Windows
3. To verify: Type `go version`

---

## Part 1: Frontend Setup

### Step 1: Open Terminal
1. Press `Win + R`, type `cmd`, press Enter
2. Navigate to your project folder:
   ```
   cd Desktop\portofolio
   ```

### Step 2: Install Dependencies
From the `portofolio` folder, run:
```
cd frontend
npm install
```

### Step 3: Start Frontend Locally
```
npm run dev
```

You should see:
```
VITE v8.0.10 ready in 804 ms

➜  Local:   http://localhost:5173/
```

**Keep this terminal open!** Open your browser and go to `http://localhost:5173`

That's it! Your portfolio is now running on your computer.

To stop: Press `Ctrl + C` in terminal

---

## Part 2: Backend Setup

### Step 1: Install Go Dependencies
Open a NEW terminal, navigate to backend folder:
```
cd Desktop\portofolio\backend
go mod tidy
```

### Step 2: Start Backend
```
go run main.go
```

You should see:
```
Database connected successfully
Server running on port 8080
```

**Keep this terminal open too!**

---

## Part 3: How to Use the Portfolio

### Frontend Pages
- **http://localhost:5173** - Your portfolio homepage (already works!)
- **http://localhost:5173/projects** - Your projects gallery
- **http://localhost:5173/blog** - Your blog posts
- **http://localhost:5173/admin** - Add new projects/blogs

### Test Admin Panel
1. Go to http://localhost:5173/admin
2. Click "Projects" tab
3. Fill in the form
4. Click "Add Project"
5. Refresh the homepage to see your project!

---

## Part 4: Deploy to the Internet (FREE)

### Step 1: Create GitHub Repository

1. Go to https://github.com
2. Click "+" → "New repository"
3. Name: `portfolio`
4. Click "Create repository"
5. Copy the commands shown (they'll look like):
   ```
   git init
   git add .
   git commit -m "first commit"
   git branch -M main
   git remote add origin https://github.com/YOURNAME/portfolio.git
   git push -u origin main
   ```

### Step 2: Push Your Code

Open terminal in your project folder and run:
```
cd Desktop\portofolio

git init
git add .
git commit -m "first commit"

git branch -M main
git remote add origin https://github.com/YOURNAME/portfolio.git
git push -u origin main
```
(Replace YOURNAME with your GitHub username)

### Step 3: Deploy Backend (Railway) - FREE

1. Go to https://railway.app
2. Click "Sign Up" → "GitHub"
3. Click "New Project"
4. Click "Empty Project"
5. Name it: `portfolio-backend`
6. Click "GitHub" → Select your `portfolio` repository
7. Go to the **Variables** tab
8. Add these variables:
   ```
   DATABASE_URL=postgres://postgres:[YOUR-PASSWORD]@db.[PROJECT].supabase.co:5432/postgres
   JWT_SECRET=any-random-string-like-this-12345
   PORT=8080
   ```
   (You'll get the DATABASE_URL from Step 4)
9. Click "Deploy"

### Step 4: Database Setup (Supabase) - FREE

1. Go to https://supabase.com
2. Click "New Project"
3. Fill in:
   - Name: `portfolio-db`
   - Password: Create a strong password
4. Wait 2 minutes for setup
5. Go to **Settings → Database**
6. Copy the "Connection string"
7. Replace `[YOUR-PASSWORD]` with the password you created
8. Paste this as DATABASE_URL in Railway

### Step 5: Deploy Frontend (Vercel) - FREE

1. Go to https://vercel.com
2. Click "Sign Up" → "GitHub"
3. Click "Add New Project"
4. Select your `portfolio` repository
5. Configure:
   - Framework Preset: `Vite`
   - Build Command: `npm run build`
   - Output Directory: `dist`
6. Go to Environment Variables
7. Add:
   ```
   VITE_API_URL=https://your-backend.railway.app/api
   ```
   (Replace with your Railway URL after deployment)
8. Click "Deploy"

---

## Part 5: After Deployment

### Getting Your Live URLs

1. **Vercel** gives you: `https://your-name.vercel.app`
2. **Railway** gives you: `https://your-name.railway.app`

### Creating Your Admin Account

1. Use Postman or curl to register:
```
curl -X POST https://your-backend.railway.app/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Your Name","email":"your@email.com","password":"yourpassword"}'
```

2. Copy the `token` from the response

3. In the frontend, update `src/api/index.ts` to add your token when making requests, or create a login page

---

## Quick Summary Commands

```bash
# Start frontend (development)
cd frontend
npm run dev

# Start backend (development)
cd backend
go run main.go

# Build frontend for production
cd frontend
npm run build

# Push to GitHub
git add .
git commit -m "update"
git push
```

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| `npm not found` | Restart terminal after installing Node.js |
| Port already in use | Change port: `npm run dev -- --port 3000` |
| Database error | Check DATABASE_URL is correct |
| CORS error | Allow your domain in backend cors config |
| 404 on pages | Check Vite routing settings |

---

## Cost Breakdown

| Service | Free Tier | Cost |
|---------|-----------|------|
| Supabase | 500MB database | $0 |
| Railway | $5/month credit | $0 |
| Vercel | Unlimited | $0 |
| GitHub | Unlimited repos | $0 |
| **TOTAL** | | **$0/month** |

---

## Need Help?

1. Check the project files first - most answers are there
2. Search Google with the exact error message
3. Ask on Stack Overflow
4. The backend is already set up and ready - you just need to deploy it!

---

## Files Created

```
portofolio/
├── frontend/              # React + TailwindCSS + Vite
│   ├── src/
│   │   ├── components/   # Navbar, Footer
│   │   ├── pages/       # Home, Projects, Blog, Admin
│   │   └── api/        # API calls to backend
│   └── package.json
│
├── backend/               # Golang + Gin + GORM
│   ├── main.go           # Entry point
│   ├── handlers/        # API endpoints
│   ├── models/          # Database models
│   ├── middleware/      # Auth
│   └── .env            # Configuration
│
├── IMPLEMENTATION_PLAN.md  # Full technical plan
├── DEPLOYMENT_GUIDE.md   # Deployment guide
└── README.md             # This file
```

---

## Next Steps After Deployment

1. Customise the content in `frontend/src/pages/`
2. Replace placeholder images with your own
3. Add your real projects and blog posts
4. Connect your custom domain (optional)
5. Add Google Analytics (optional, free)

---

**You're done!** 🎉 Your portfolio is now live on the internet!

If you get stuck at any step, just let me know which step and what error you see.