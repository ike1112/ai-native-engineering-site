# Waline Comments Setup Guide

Your site now uses **Waline** for comments instead of Giscus. This allows users to comment without needing a GitHub account.

## Quick Start

### 1. Get Your Waline Server URL

The easiest way is to use Waline's official free service:

1. Go to [Waline Docs - Get Started](https://waline.js.org/guide/get-started.html)
2. Follow the deployment guide (supports Vercel, Railway, Render, etc.)
3. You'll get a server URL like: `https://your-waline-server.vercel.app`

### 2. Set Environment Variable

Add to your `.env` file (or your hosting platform's environment variables):

```env
VITE_WALINE_SERVER_URL="https://your-waline-server.vercel.app"
```

### 3. That's it!

Comments will appear on your site. Users can:
- Create an account
- Leave nested/threaded comments
- Reply to other comments
- No GitHub login required

## Features

✅ User accounts (email or social login)  
✅ Nested/threaded comments  
✅ Comment reactions  
✅ Spam protection  
✅ Self-hosted or free managed service  

## Configuration

The Waline component is in [src/components/CommunityBlock.tsx](/src/components/CommunityBlock.tsx).

Default options:
- **Language**: English
- **Path**: Current page pathname (each page gets its own comment thread)

To customize further, see [Waline Client Options](https://waline.js.org/reference/client/options.html).

## Migration from Giscus

If you had previous Giscus comments, they won't automatically migrate. You'd need to:
1. Export comments from Giscus (via GitHub Discussions)
2. Import to Waline using their import tool (if available)

For a fresh start, Waline begins with zero comments.

## Support

- [Waline Documentation](https://waline.js.org/)
- [Waline GitHub](https://github.com/walinejs/waline)
