# Publishing Intention Architect for Testing

This plan outlines the steps for putting the **Intention Architect** app onto a public URL for shared testing.

## 1. Safety & Security
Before you publish, I have already updated your `.gitignore` to include `.env` files. This prevents your `GEMINI_API_KEY` from being accidentally pushed to GitHub.

> [!IMPORTANT]
> When you deploy (see steps below), you must add your `GEMINI_API_KEY` to the "Environment Variables" section of your hosting provider's dashboard.

## 2. Option A: Vercel (Easiest for Vite)
Vercel is the most seamless hosting provider for Vite-based React apps.
1. **GitHub Sync**: Push your code to a GitHub repository.
2. **Connect**: Link your GitHub account at [vercel.com](https://vercel.com).
3. **Configure**: Select the "Intention Architect" repository.
4. **Environment Variables**: In the dashboard, add `GEMINI_API_KEY` with your key from the local `.env`.
5. **Deploy**: Click "Deploy" and it will be live at a custom sub-domain in about 1 minute.

## 3. Option B: Local Tunnel (The "Quick & Dirty" Way)
If you just want to show someone the app *right now* while it's running on your computer:
1. Ensure your dev server is active: `npm run dev` (Port 3004).
2. Run this command in a terminal:
    ```powershell
    npx localtunnel --port 3004
    ```
3. **Share the URL**: It will give you a temporary public URL that tunnels to your computer.

## 4. Option C: Netlify CLI
1. Install globally: `npm install -g netlify-cli`.
2. Run build: `npm run build`.
3. Deploy: `netlify deploy --prod --dir=dist`.

## Recommendation
I suggest **Vercel** for a permanent, professional test link. It's free for personal projects and handles the build automatically.

**Which option would you like to pursue?** I can help you with the specific configurations (like `vercel.json`) once you decide.
