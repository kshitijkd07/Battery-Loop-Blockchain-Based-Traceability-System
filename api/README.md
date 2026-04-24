# B-LOOP API - EV Battery Circular Economy Platform

## 🚀 Deployment to Railway

This application is configured for easy deployment to Railway.

### Prerequisites
- Railway account (https://railway.app)
- GitHub repository

### Deployment Steps

1. **Connect to Railway**
   - Go to https://railway.app
   - Sign up/Login
   - Click "New Project" → "Deploy from GitHub repo"

2. **Deploy the API**
   - Select this repository
   - Railway will automatically detect it's a Node.js app
   - The app will build and deploy automatically

3. **Environment Variables** (Optional)
   Railway sets `PORT` automatically. Other variables are optional for demo:
   ```
   NODE_ENV=production
   ```

4. **Database**
   - SQLite database is included in the repo
   - Railway provides persistent storage
   - Database will be initialized automatically on first deploy

### Post-Deployment

1. **Get the API URL** from Railway dashboard
2. **Update Frontend** to point to the new API URL
3. **Test the endpoints** using the Railway-provided URL

### Demo URLs (after deployment)
- API Base: `https://your-app-name.railway.app`
- Health Check: `https://your-app-name.railway.app/health`
- Batteries: `https://your-app-name.railway.app/api/batteries`

### Troubleshooting

- **Build fails**: Check Railway logs
- **Database issues**: Database initializes automatically
- **Port issues**: Railway sets PORT automatically

## 🛠️ Local Development

```bash
npm install
npm run db:init
npm run db:seed
npm run dev
```

## 📱 Frontend Deployment

Deploy the `web-portal` folder separately to Vercel/Netlify for the frontend.

