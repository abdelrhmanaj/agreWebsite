# Render Deployment Guide for TechnoPlant

This guide will help you deploy your TechnoPlant MERN application to Render.

## Prerequisites

- A Render account (free tier available)
- A MongoDB Atlas account (free tier available)
- A Cloudinary account (free tier available for image uploads)
- Your code pushed to a GitHub repository

## Step 1: Prepare Your Database

### MongoDB Atlas Setup
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free account and create a new cluster
3. In Database Access, create a database user with username and password
4. In Network Access, allow access from anywhere (0.0.0.0/0) for simplicity
5. Click "Connect" → "Connect your application"
6. Copy the connection string, it will look like:
   ```
   mongodb+srv://username:password@cluster.mongodb.net/technoplant?retryWrites=true&w=majority
   ```

## Step 2: Prepare Cloudinary (for image uploads)

1. Go to [Cloudinary](https://cloudinary.com) and create a free account
2. Go to Dashboard → Settings
3. Copy your:
   - Cloud name
   - API Key
   - API Secret

## Step 3: Push Code to GitHub

1. Initialize git if not already done:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   ```

2. Create a repository on GitHub
3. Push your code:
   ```bash
   git remote add origin https://github.com/your-username/agreWebsite.git
   git branch -M main
   git push -u origin main
   ```

## Step 4: Deploy to Render

1. Go to [Render Dashboard](https://dashboard.render.com)
2. Click "New +" → "Web Service"
3. Connect your GitHub repository
4. Render will automatically detect the `render.yaml` file
5. Review the configuration:
   - **Build Command**: `npm install && npm run install:all && npm run build`
   - **Start Command**: `npm start`
   - **Region**: Choose the closest region to your users

## Step 5: Set Environment Variables

In your Render web service, add these environment variables:

| Variable | Value |
|----------|-------|
| `NODE_ENV` | `production` |
| `PORT` | `10000` |
| `MONGODB_URI` | Your MongoDB connection string from Step 1 |
| `JWT_SECRET` | Generate a long random string (min 32 chars) |
| `CLIENT_URL` | Your Render URL (e.g., `https://technoplant-api.onrender.com`) |
| `ADMIN_EMAIL` | Your admin email (e.g., `abdelrhmanaja@gmail.com`) |
| `ADMIN_PASSWORD` | Strong password for admin account |
| `CLOUDINARY_CLOUD_NAME` | Your Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Your Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Your Cloudinary API secret |

## Step 6: Deploy

1. Click "Create Web Service"
2. Render will build and deploy your application
3. Wait for the deployment to complete (usually 2-5 minutes)
4. Once deployed, you'll get a URL like `https://technoplant-api.onrender.com`

## Step 7: Update CLIENT_URL

After deployment:
1. Copy your Render service URL
2. Go to your Render service settings
3. Update the `CLIENT_URL` environment variable with your actual Render URL
4. Redeploy the service

## Verification

1. Visit your Render URL
2. You should see the TechnoPlant frontend
3. Test the API health endpoint: `https://your-url.onrender.com/api/health`
4. Test user registration and login

## Troubleshooting

### Build Fails
- Check the build logs in Render dashboard
- Ensure all dependencies are in package.json files
- Make sure the build command is correct

### Database Connection Error
- Verify MONGODB_URI is correct
- Check MongoDB Atlas IP whitelist (0.0.0.0/0)
- Ensure database user has correct permissions

### Frontend Not Loading
- Check that client/dist folder exists after build
- Verify static file serving in server/src/index.js
- Check CLIENT_URL environment variable

### Socket.io Issues
- Render supports WebSockets by default
- Ensure Socket.io version matches between client and server

## Cost

- **Render Free Tier**: 750 hours/month (sufficient for development)
- **MongoDB Atlas Free Tier**: 512 MB storage
- **Cloudinary Free Tier**: 25 GB storage/month

## Notes

- The `render.yaml` file in your repository automates most of the configuration
- Your server now serves both API and static frontend files
- The build process installs dependencies for both client and server
- Socket.io is configured to work with Render's infrastructure
