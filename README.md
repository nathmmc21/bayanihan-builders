# Bayanihan Builders

Bayanihan Builders is a Filipino-culture-inspired board game about growing a village together. Play on one device, play against Kapwa Bot, or create an online room to play across devices.

Players roll and move around the board, draw Question, Trivia, and Mystery cards, earn or spend game money, and build village parts. The first player to complete all eight village categories wins. If players finish in the same round, the player with more money wins; equal balances result in a draw.

## Game modes

- **Pass & Play:** 2–4 people take turns on one device.
- **Kapwa Bot:** Play a solo game against the computer.
- **Online rooms:** Create a 2–4 player room and share its code so friends can join on their own devices.

Building on any turn is enabled by default. The setup screen lets you turn it off so building is limited to the designated spaces.

## Run locally

You need Node.js and npm. From this project folder, run:

```powershell
npm install
npm run dev
```

Open the local address printed by Vite. Pass & Play and Kapwa Bot work without Firebase. To make changes and create a production build, run:

```powershell
npm run build
```

## Set up Firebase for online play

Online rooms use Firebase Authentication and Cloud Firestore. Local play does not need Firebase.

1. Create a Firebase project and register a Web app in it.
2. In **Authentication → Sign-in method**, enable **Anonymous** sign-in.
3. Create a Cloud Firestore database.
4. Copy the example environment file and add the Web app configuration values:

   ```powershell
   Copy-Item .env.example .env
   ```

   Put each value from Firebase’s Web app configuration into its matching `VITE_FIREBASE_...` setting in `.env`.

5. Deploy the Firestore rules from this project:

   ```powershell
   firebase login
   firebase deploy --only firestore:rules
   ```

6. Restart the development server after changing `.env`.

Keep `.env` on your computer. It is excluded by `.gitignore`; do not add real credentials or private keys to `.env.example` or commit them.

## Deploy to Firebase Hosting

After Firebase CLI is installed and signed in, build and deploy the site:

```powershell
npm run build
firebase deploy --only hosting
```

The Firebase project in `.firebaserc` is the project this checkout currently targets. To deploy to a different Firebase project, select your own project with `firebase use --add` first.

## Project layout

- `src/App.tsx` — title screen, setup, and game mode selection
- `src/components/` — board, game screen, cards, dice, and dialogs
- `src/data/` — board spaces, questions, trivia, and village parts
- `src/engine/` — game rules, saved games, and sound effects
- `src/services/` — Firebase rooms and online voice chat
- `public/` — images and audio used by the game
- `firestore.rules` — access rules for online rooms and voice signaling

## Main tools

React, TypeScript, Vite, Tailwind CSS, and Firebase.
