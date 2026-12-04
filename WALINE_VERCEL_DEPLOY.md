# Deploy Waline Backend to Vercel - Step by Step

Don't worry! Vercel deployment is very straightforward. Here's exactly what to do:

## Prerequisites

- A [GitHub account](https://github.com)
- A [Vercel account](https://vercel.com) (free, sign up with GitHub)

## Step 1: Deploy to Vercel (One-Click)

Click this button to deploy Waline directly to Vercel:

**[🚀 Deploy to Vercel](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fwalinejs%2Fwaline%2Ftree%2Fmain%2Fexample)**

This will:
1. Ask you to log in with GitHub (if not already logged in)
2. Create a new repository in your GitHub account
3. Deploy it to Vercel

## Step 2: Create a Database (Free)

After deployment, you need to connect a database:

1. In Vercel dashboard, click **"Storage"** (left sidebar)
2. Click **"Create Database"** → Select **"Neon"** → Click **"Continue"**
3. Create a Neon account (free) → Accept and configure defaults → Click **"Continue"**
4. Give it a name (you can keep the default) → Click **"Create"**
5. Now click **"Connect"** next to your new database → Click **"Connect Project"**

## Step 3: Run SQL to Set Up Tables

1. In the database details, click **"Open in Neon"**
2. In Neon, go to **"SQL Editor"** (left sidebar)
3. Copy the SQL from here: [waline.pgsql](https://raw.githubusercontent.com/walinejs/waline/main/assets/waline.pgsql)
4. Paste it into the SQL Editor and click **"Run"**

## Step 4: Redeploy Your Vercel App

1. Go back to Vercel
2. Click **"Deployments"** (left sidebar)
3. Click on the latest deployment
4. Click the **"Redeploy"** button (top right)
5. Wait 1-2 minutes for it to complete

## Step 5: Get Your Server URL

1. Click **"Visit"** to see your deployed app
2. Copy the URL from your browser (should look like: `https://waline-xxx.vercel.app`)

**This is your `VITE_WALINE_SERVER_URL`!**

## Step 6: Connect to Your Site

Back in your ai-native-engineering-site project:

1. Create a `.env.local` file (or update `.env`)
2. Add:
```env
VITE_WALINE_SERVER_URL="https://waline-xxx.vercel.app"
```

3. Run your site:
```bash
npm run dev
```

4. Go to any page with comments → you should see the comment box!

## Step 7: Set Up Admin Account (Optional but Recommended)

1. Visit: `https://waline-xxx.vercel.app/ui/register`
2. Register your account (first person to register becomes admin)
3. You can now manage comments at: `https://waline-xxx.vercel.app/ui`

## That's It! 🎉

Your comment system is now live. Users can:
- Create accounts
- Leave comments
- Reply to each other
- No GitHub login needed

## Troubleshooting

**Comments don't show up?**
- Double-check your `VITE_WALINE_SERVER_URL` is correct
- Make sure the Vercel deployment shows "Ready" status
- Restart your dev server (`npm run dev`)

**Vercel deployment failed?**
- Check the Vercel logs: go to your Vercel dashboard → Deployments tab
- Make sure database is connected and tables were created via SQL

**More help?**
- [Waline Docs - Vercel Deploy](https://waline.js.org/guide/deploy/vercel.html)
- [Waline GitHub](https://github.com/walinejs/waline)
