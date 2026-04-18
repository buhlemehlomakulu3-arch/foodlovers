# 🍔 Food Lovers — Setup Guide
# Follow these steps exactly and your site will be live!

═══════════════════════════════════════════════════════
  STEP 1 — Install Node.js (if you haven't already)
═══════════════════════════════════════════════════════

1. Go to https://nodejs.org
2. Download the LTS version (green button)
3. Install it — keep clicking Next
4. When done, open a terminal and type:
     node --version
   You should see something like v20.x.x ✅


═══════════════════════════════════════════════════════
  STEP 2 — Create your Firebase project
═══════════════════════════════════════════════════════

1. Go to https://console.firebase.google.com
2. Click "Add Project" → name it "foodlovers" → Continue
3. Disable Google Analytics (not needed) → Create project

4. Set up Firestore:
   - In left sidebar → Build → Firestore Database
   - Click "Create database"
   - Choose "Start in test mode" → Next → Enable

5. Get your Admin SDK credentials:
   - Click the gear icon ⚙️ (top left) → Project Settings
   - Click the "Service accounts" tab
   - Click "Generate new private key" → Download the JSON file
   - Open that JSON file — you'll need 3 values from it:
       • project_id
       • client_email
       • private_key


═══════════════════════════════════════════════════════
  STEP 3 — Configure your .env file
═══════════════════════════════════════════════════════

1. In the foodlovers folder, copy .env.example to .env:
   (just rename or duplicate the file)

2. Open .env and fill in your values:

   FIREBASE_PROJECT_ID=your-project-id-here
   FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
   FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nABC123...\n-----END PRIVATE KEY-----\n"

   ⚠️  The private key must stay in double quotes
   ⚠️  Keep the \n characters as-is (don't replace with real line breaks)


═══════════════════════════════════════════════════════
  STEP 4 — Install dependencies & run
═══════════════════════════════════════════════════════

1. Open a terminal IN the foodlovers folder
   (In VS Code: Terminal → New Terminal)

2. Install packages:
     npm install

3. Start the server:
     npm start

4. Open your browser and go to:
     http://localhost:3000          ← Customer site
     http://localhost:3000/admin.html ← Admin panel


═══════════════════════════════════════════════════════
  STEP 5 — Seed the menu (first time only)
═══════════════════════════════════════════════════════

1. Open http://localhost:3000/admin.html
2. Click "Menu Manager" tab
3. Click "Reset to Defaults" — this loads all 9 food items
4. Done! The customer site will now show the menu.


═══════════════════════════════════════════════════════
  STEP 6 — Set your contact & bank details
═══════════════════════════════════════════════════════

1. In admin panel → click "Settings" tab
2. Fill in your email, phone, hours, address
3. Fill in your BANK DETAILS (this shows to customers who pay by EFT)
4. Click "Save & Publish"
5. Open the customer site — your info is live!


═══════════════════════════════════════════════════════
  STEP 7 — Make it accessible on other machines
         (same WiFi network)
═══════════════════════════════════════════════════════

While your server is running, other people on the SAME
WiFi can access your site using your computer's IP address.

To find your IP:
  - Windows: open cmd → type: ipconfig
    Look for "IPv4 Address" e.g. 192.168.1.5

  - Mac/Linux: open terminal → type: ifconfig or ip addr

Then share this link with people on your WiFi:
  http://192.168.1.5:3000   (replace with your actual IP)


═══════════════════════════════════════════════════════
  STEP 8 — Deploy to the internet (FREE with Firebase)
═══════════════════════════════════════════════════════

To make your site available to ANYONE on the internet:

1. Install Firebase CLI:
     npm install -g firebase-tools

2. Login:
     firebase login

3. Init hosting (run inside foodlovers folder):
     firebase init hosting
   - Select your project
   - Public directory: public
   - Single page app: No
   - Overwrite index.html: No

4. Deploy:
     firebase deploy --only hosting

5. Your site will be live at:
     https://your-project-id.web.app  🎉

   ⚠️  Note: Firebase Hosting serves STATIC files only.
   For your Node.js backend (server.js) to work online,
   you'll need to deploy it to a free service like:
     • Render.com (free tier, recommended)
     • Railway.app
     • Glitch.com
   
   This is a future step — for now localhost works perfectly!


═══════════════════════════════════════════════════════
  PROJECT STRUCTURE
═══════════════════════════════════════════════════════

foodlovers/
├── server.js          ← Node.js backend (the brain)
├── package.json       ← Dependencies list
├── .env               ← Your Firebase secrets (NEVER share this)
├── .env.example       ← Template showing what .env needs
├── SETUP.md           ← This file
└── public/
    ├── index.html     ← Customer-facing website
    └── admin.html     ← Owner dashboard


═══════════════════════════════════════════════════════
  TROUBLESHOOTING
═══════════════════════════════════════════════════════

"Cannot find module 'express'"
→ Run: npm install

"Error: Failed to determine service account"
→ Check your .env file — make sure all 3 Firebase values are correct

"Port 3000 already in use"
→ Change PORT=3001 in .env and visit http://localhost:3001

Menu not showing on customer site
→ Go to admin → Menu Manager → click "Reset to Defaults"

Orders not saving
→ Make sure Firestore is in "test mode" in Firebase Console
