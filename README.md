# Bayanihan Builders — Web & Mobile Board Game

A Monopoly-inspired Filipino cultural board game and clay-diorama village builder built with **React**, **TypeScript**, **Tailwind CSS v4**, **Firebase** (online rooms & real-time sync), and an optional **Phaser 3** animation module.

## Folder Structure

```text
bayanihan-builders/
├── .env.example
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── src/
    ├── vite-env.d.ts
    ├── main.tsx
    ├── index.css
    ├── App.tsx
    ├── types/
    │   └── game.ts                         # Strict TypeScript interfaces
    ├── data/
    │   ├── boardSpaces.ts                  # Exact 40-space Filipino game board
    │   ├── villageParts.ts                 # Official village parts & prices (₱10–₱150)
    │   ├── cards.ts                        # All 108 official cards (54 Q + 27 Trivia + 27 Money)
    │   └── banknotes.ts                    # Official ₱10–₱500 Play Money specs
    ├── engine/
    │   ├── soundEngine.ts                  # Web Audio synth (dice, hops, kulintang, clay pop)
    │   └── gameLogic.ts                    # Pure TS game rules, deck shuffling & tie-breakers
    ├── services/
    │   └── firebase.ts                     # Firebase Auth + Firestore room sync
    ├── phaser/
    │   └── BoardScene.ts                   # Optional Phaser 3 animation overlay
    └── components/
        ├── Banknote.tsx                    # Official Play Money SVG bills
        ├── PipDie.tsx                      # 3D tumbling tactile pip die
        ├── ClayPartIcon.tsx                # Glossy clay-diorama miniature SVGs
        ├── ExactBayanihanBoard.tsx         # Pixel-accurate 1000x1000 SVG tabletop board
        ├── CardsUI.tsx                     # 3D-flipping card backs, fronts & confetti
        ├── DeckBrowserModal.tsx            # Searchable 108-card & Play Money viewer
        └── GameModals.tsx                  # Lobby, Rules & Banker Settings modals
```

## Quick Start

```bash
cd bayanihan-builders
npm install
cp .env.example .env   # Optional: add Firebase keys for cross-device online multiplayer
npm run dev
```

## Mobile App Packaging (Android / iOS via Capacitor)

```bash
npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios
npx cap init "Bayanihan Builders" "com.bayanihan.builders" --web-dir dist
npm run build
npx cap add android
npx cap open android
```
