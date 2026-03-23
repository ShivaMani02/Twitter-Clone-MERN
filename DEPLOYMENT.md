# Deployment Guide (Monorepo Setup)

This guide walks you through deploying your **Twitter MERN Clone** as a Monorepo from a single GitHub repository.

Because we have a `backend` folder and a `frontend` folder residing under one Parent Folder, Render requires specific settings so the application builds properly without losing directory contexts.

## 1. Preparing Variables & CORS for Production

**Backend Configuration (`backend/.env`)**
When you deploy, Render generates a live URL for your backend (e.g., `https://twitter-clone-app.onrender.com`).
You must configure your backend `CLIENT_URL` to point to this exact URL (or your frontend URL if split) so that Cookies and cross-origin policies (`CORS`) map cleanly.
*If hosting as a Single Full-Stack App on the same URL instance, relative URL requests execute effortlessly out of the box.*

**Frontend Configuration (`frontend/.env`)**
To instruct your React App to talk to your live server dynamically, create a `.env` in the `frontend/` repository and add your API URL:
```env
VITE_API_URL=https://twitter-clone-app.onrender.com
```
*Note:* If you are deploying them combined on one Render Web Service as I pre-configured, you do NOT technically need this since Axios uses relative `/api` paths natively. However, providing it solidifies exact path routing.

---

## 2. Deploying to Render

This codebase is specifically built so **you only need to create ONE Web Service** on Render that auto-runs the backend and automatically serves the `frontend/dist` static React chunks!

1. Push your exact root repository (`d:\Code Playground\Twitter MERN`) to GitHub.
2. Log into Render, click **New+** -> **Web Service**.
3. Connect your deployed GitHub Repository.

### Root Directory System (Monorepo Settings)
When you configure the Web Service, Render needs to understand where to build constraints. Input these exact parameters:
- **Build Command:** `npm run build`
- **Start Command:** `npm run start`

**DO NOT set a "Root Directory" option on Render**. Leave it blank! 
Because we set up scripts inside the root package (`d:\Code Playground\Twitter MERN\package.json`), Render will execute them from the top level. The `build` script will automatically cd into `frontend`, build the static files, then fallback to install backend dependencies simultaneously.

### 3. Adding the Environment Keys
Scroll down inside your Render Web Service creation pane to **Environment Variables**.
Inject your variables:

| KEY | VALUE | Description |
|---|---|---|
| `NODE_ENV` | `production` | **VITAL.** Triggers the backend into Static Rendering Mode! |
| `CLIENT_URL` | `https://your-onrender-url.onrender.com` | Manages CORS rules |
| `MONGODB_URI` | `mongodb+srv://...` | Connections to Atlas DB |
| `JWT_SECRET` | `yoursupersecret` | Security token |
| `CLOUDINARY_CLOUD_NAME` | `...` | Upload bucket |
| `CLOUDINARY_API_KEY` | `...` | Bucket Key |
| `CLOUDINARY_API_SECRET` | `...` | Bucket Secret |
| `GMAIL_USER`| `xxxx@gmail.com` | App Email |
| `GMAIL_PASS` | `xxxx xxxx xxxx xxxx` | 16-digit SMTP password |

### How The Architecture Works Post-Deployment
When the pipeline successfully completes, Render runs `node server.js` from your Backend.
Because you supplied `NODE_ENV=production`:
1. Express registers your API routes (`/api/auth`, `/api/tweets`).
2. At the end of the script, Express reads `path.join(__dirname, '../frontend/dist')` and immediately acts as a static HTML file server for your built React UI!
3. If users load `/profile` directly, Express uses a Fallback route (`*`) and pushes `index.html`, allowing `react-router-dom` to process the path natively.

Enjoy your completely deployed Full-Stack App from a single click!
