# Vercel Deployment Guide

Since this is a Vite-based React application, deploying to Vercel is straightforward. You have two main options:

## Option 1: GitHub Integration (Recommended)
This is the best method as it enables **Automatic Deployments** every time you push code to your repository.

1.  **Push your code to GitHub**:
    - Create a new repository on GitHub.
    - Run the following commands in your terminal:
      ```bash
      git init
      git add .
      git commit -m "Initial commit"
      git branch -M main
      git remote add origin <your-github-repo-url>
      git push -u origin main
      ```
2.  **Connect to Vercel**:
    - Go to [vercel.com](https://vercel.com) and log in.
    - Click **"Add New"** > **"Project"**.
    - Import your GitHub repository.
3.  **Configure Build Settings**:
    - Vercel should automatically detect **Vite**.
    - Ensure the settings are:
        - **Framework Preset**: `Vite`
        - **Build Command**: `npm run build`
        - **Output Directory**: `dist`
4.  **Deploy**:
    - Click **"Deploy"**. Your site will be live in a minute!

---

## Option 2: Vercel CLI (Quickest)
Use this if you don't want to use GitHub right now.

1.  **Install Vercel CLI**:
    ```bash
    npm install -g vercel
    ```
2.  **Login**:
    ```bash
    vercel login
    ```
3.  **Deploy**:
    - Run the following command in the root of your project:
      ```bash
      vercel
      ```
    - Follow the prompts (press Enter for defaults).
    - To deploy to production, run:
      ```bash
      vercel --prod
      ```

---

## Important Notes
- **Environment Variables**: If you add a backend or API keys later, you can add them in the Vercel Dashboard under **Project Settings > Environment Variables**.
- **Local Testing**: Always run `npm run build` locally first to ensure there are no build errors before deploying.
