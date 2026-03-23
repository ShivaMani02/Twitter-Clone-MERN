# Twitter Clone - MERN Stack

A fully functioning Twitter/X/Threads clone built strictly to requirements with the MERN stack.

## Architecture & Code Highlights
- **MongoDB**: Structured perfectly with Schemas (`User`, `Tweet`, `Otp`). Utilizes a powerful `TTL` (Time To Live) index for `Otp` so that verification codes are automatically dropped 10 minutes after insertion.
- **Express + Node.js**: Modular endpoints divided into `auth`, `tweets`, `users`. Features `httpOnly` secure JWT cookies ensuring safety against XSS alongside `bcrypt` for password hashing and validation.
- **React (Vite) & Tailwind**: 100% responsive interface mapping to a classic dynamic Twitter setup. Full "dark mode" implementation (`bg-black`), zero nested ternaries, error handlings wrapped in `try/catch` and fully `async/await`.
- **Cloudinary Storage**: Complete end-to-end media manipulation. Leverages `multer-storage-cloudinary` to intercept multipart uploads, uploads images cleanly, and features full destruction logic — meaning that updating an avatar or deleting a tweet automatically deletes the resource from Cloudinary!

## Key Features Built
1. **Secure Registration flow**: Users submit details -> An OTP is sent via Gmail using Nodemailer -> Account is marked `isVerified: false`.
2. **OTP Verification Logic**: Users enter the 6-digit OTP -> Code is validated -> System updates `isVerified: true` -> Automatic Login execution. Logins for unverified users are strictly blocked.
3. **Infinite Scrolling**: A highly-optimized API + Redux/State fetch logic. The home feed grabs 20 records sequentially using `react-intersection-observer` avoiding initial bulk queries.
4. **Interactive Profiles**: Profiles track nested arrays (`followers`, `following`, `likes`). The active counts open full dynamic Modal popups, and the UI dynamically splits Tweets and Liked tweets into specific Tabs.
5. **Debounced Search Algorithm**: A custom 500ms delay algorithm intercepts the user's keystrokes. Once settled, it fetches the result against a `$regex` Mongoose match for names & usernames. If left completely empty, it relies on MongoDB `$sample` aggregation to return random Follow Recommendations.

## Application Structure (In Short)

### Seed Data
Included is a `backend/seed.js` script to instantly populate your application with realistic data.
- **Run Using:** `node seed.js` (inside `backend` directory)
- **What it does:** Wipes the database and injects 4 unique users with Unsplash avatars, random followings, and 5 tweets (with images and text) spanning different topics.
- **Login Credentials:** `john@example.com` | `password123`

### API Routes (Backend)
- **Auth:** `POST /api/auth/register`, `/verify-otp`, `/resend-otp`, `/login`, `/logout`, `GET /me`
- **Tweets:** `GET /api/tweets` (with `?page=x`), `POST /api/tweets`, `DELETE /:id`, `PUT /:id/like`, `GET /likes/:userId`, `GET /user/:userId`
- **Users:** `GET /api/users/search`, `GET /:username`, `PUT /profile`, `PUT /:id/follow`

### Pages (Frontend)
- **`/welcome` (Landing):** The unauthenticated splash page showcasing the brand and Login/Signup links.
- **`/register` & `/login`:** Authentication forms tied tightly to JWT-cookie mechanisms and OTP validation.
- **`/` (Home):** The main authenticated feed populated dynamically with infinite scrolling logic and new Tweet creation blocks.
- **`/profile/:username`:** Dynamic tracking area rendering Follower stats, nested navigation tabs (Posts/Likes), and profile editing moduals.

## Getting Started

### 1. Configure the Backend Vault
Navigate to `backend/.env` and replace the Dummy credentials with your genuine data:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/twitter-clone
JWT_SECRET=supersecret123
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
GMAIL_USER=your_email@gmail.com
GMAIL_PASS=your_app_password
CLIENT_URL=http://localhost:5173
```
*(Pro-tip: For Gmail, navigate to your Account Security and create a specific App Password instead of your real password)*

### 2. Streamlined Installation
To pull down dependencies for the roots and both sub-folders simultaneously, run:
```bash
npm run install-all
```

### 3. Launch the Complete Ecosystem
I've rigged a `concurrently` script. Ensure you are at the Root matching this README:
```bash
npm run dev
```
Both the Backend logic (Port 5000) and Frontend GUI (Port 5173 / React Vite) will synchronize directly!

---

## Testing API Integrations / Postman Collection
To allow easy manipulation and exploration of the backend rules out-of-the-box, I have generated a plug-and-play Postman environment.

1. Open Postman.
2. Click **Import** (top left).
3. Select the file named `Twitter_Clone_MERN.postman_collection.json` located dynamically in your root directory.
4. Once loaded, click on the **Twitter Clone MERN** collection, navigate to **Variables**:
   - `base_url`: Target points to `http://localhost:5000/api`
   - `tweet_id`: Temporary string you can populate once a tweet is executed to quickly test the edit/delete targets.
   - `user_id`: Target points to dynamic manipulation scripts.

Enjoy diving into the clone! Fully responsive, incredibly fast, and optimally structured.
