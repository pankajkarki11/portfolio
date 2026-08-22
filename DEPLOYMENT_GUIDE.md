# Deployment Guide (Free Tier)

## Prerequisites
- GitHub account
- Supabase account (free)
- Vercel account (free)
- Railway account (free) OR Render (free)

---

## Step 1: Database Setup (Supabase)

### 1.1 Create Supabase Project
1. Go to [supabase.com](https://supabase.com)
2. Click "New Project"
3. Fill in details:
   - **Name:** portfolio-db
   - **Database Password:** Your secure password (remember this!)
4. Wait for setup to complete (~2 minutes)

### 1.2 Get Connection String
1. Go to **Settings → Database**
2. Find "Connection string" section
3. Copy the PostgreSQL URL
4. Replace `[YOUR-PASSWORD]` with your actual password

---

## Step 2: Backend Deployment (Railway)

### 2.1 Deploy to Railway
```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Initialize project
railway init

# Select "Empty Project"
# Connect to GitHub repository

# Add environment variables in Railway dashboard:
DATABASE_URL=postgres://postgres:[PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres
JWT_SECRET=your-secure-random-secret
PORT=8080
```

### 2.2 Alternative: Deploy to Render
1. Go to [render.com](https://render.com)
2. Create "New Web Service"
3. Connect GitHub repository
4. Set:
   - Build Command: `go build`
   - Start Command: `./portfolio-api`
   - Environment: `Go`

---

## Step 3: Frontend Deployment (Vercel)

### 3.1 Deploy to Vercel
```bash
# Install Vercel CLI
npm install -g vercel

# Login
vercel login

# Deploy
cd frontend
vercel
```

### 3.2 Alternative: Deploy via GitHub
1. Push code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Click "Add New Project"
4. Import GitHub repository
5. Configuration:
   - Framework Preset: `Vite`
   - Build Command: `npm run build`
   - Output Directory: `dist`
6. Add Environment Variables:
   ```
   VITE_API_URL=https://your-backend.railway.app/api
   ```

---

## Step 4: Environment Variables Setup

### Backend (.env on Railway/Render)
```
DATABASE_URL=postgres://postgres:[PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres
JWT_SECRET=generate-a-secure-random-string-here
PORT=8080
```

### Frontend (.env on Vercel)
```
VITE_API_URL=https://your-backend-url/api
```

---

## Step 5: Verify Deployment

1. **Backend Health Check**
   ```
   curl https://your-backend.railway.app/api/projects
   ```

2. **Frontend Check**
   - Visit your Vercel URL
   - Test navigation between pages

3. **API Endpoints**
   - `POST /api/auth/register` - Create admin account
   - `POST /api/auth/login` - Login
   - `GET /api/projects` - Get projects (public)
   - `GET /api/blogs` - Get blogs (public)

---

## Free Tier Limits Summary

| Service | Free Tier Limit |
|---------|--------------|
| **Supabase Database** | 500MB, 2 concurrent connections |
| **Supabase Storage** | 1GB, 50MB per file |
| **Railway** | $5 credit/month (~500 hours) |
| **Vercel** | Unlimited projects |
| **GitHub** | Unlimited repositories |

---

## Project URLs After Deployment

```
Frontend:  https://[your-name].vercel.app
Backend:  https://[your-name].railway.app
Database: db.[project-ref].supabase.co
```

---

## Troubleshooting

### Common Issues
1. **Database Connection**: Ensure IP is whitelisted in Supabase
2. **CORS Errors**: Configure allowed origins in backend
3. **401 Errors**: Check JWT_SECRET matches
4. **Upload Fails**: Increase file size limit in nginx

### Useful Commands
```bash
# Railway logs
railway logs

# Railway restart
railway restart
```

---

## Total Cost: $0/month ✓