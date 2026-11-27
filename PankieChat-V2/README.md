# PankieChat V2 — Vercel starter

This is the first deployable PankieChat V2 version.

## Included
- Responsive dark Liquid Glass interface
- Firebase Email/Password sign-up and sign-in
- Firebase Auth session persistence
- Sign out
- Best-effort user profile write to Realtime Database
- Vercel static hosting configuration

## Deploy to Vercel
1. Extract this ZIP.
2. Push the extracted project files to a GitHub repository (the `index.html`, `app.js`, `firebase.js`, `style.css`, and `vercel.json` files should be at the repository root).
3. In Vercel, choose **Add New → Project**, import the repository, and deploy.
4. No build command is required. The project is a static site.
5. In Firebase Console → Authentication → Settings → Authorized domains, add the Vercel domain shown after deployment.

## Firebase notes
- Email/Password provider must be enabled.
- Firebase client configuration is included in `firebase.js`. Firebase web config is intended to be public; protect data with Firebase Security Rules.
- Realtime Database profile writing is best-effort. If database rules reject the write, account creation and login still work, but the profile record will not be saved.
- Do not make the database publicly writable. Configure per-user rules before adding real chat features.

## Current limitation
This version connects Firebase Authentication only. The chat area is a starter screen; real-time messaging, user search, media uploads, voice messages, and location sharing are not implemented yet.
