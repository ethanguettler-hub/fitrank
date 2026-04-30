# FitRank

FitRank is a modern full-stack fitness habit app that gamifies daily consistency. Users log strength training, hydration, nutrition, sleep, and steps to earn a daily score, rank tier, XP, badges, streaks, and leaderboard placement.

## Competition Summary

FitRank turns everyday fitness habits into a game. The app rewards measurable progress, consistency, social accountability, and self-improvement with score-based ranks, weekly/monthly charts, challenges, body progress tracking, and AI coach-style feedback.

## Run

```bash
node server.js
```

Then open:

```text
http://localhost:3000
```

## GitHub Pages Website

FitRank also works as a static GitHub Pages site. When hosted without the Node API, it automatically uses browser demo data and local storage.

To publish with only the GitHub website:

1. Create a new GitHub repository named `fitrank`.
2. Click **uploading an existing file**.
3. Upload these files and folders from this project:
   - `README.md`
   - `package.json`
   - `server.js`
   - `public/`
   - `.gitignore`
4. After upload, go to **Settings -> Pages**.
5. Set **Source** to `Deploy from a branch`.
6. Set branch to `main` and folder to `/public`.
7. Save. GitHub will give you a public website URL.

The website URL will look like:

```text
https://YOUR_USERNAME.github.io/fitrank/
```

## What is included

- React dashboard UI with mobile-first responsive layout
- Node backend API with a local JSON data store that auto-seeds on first run
- Daily checklist scoring from 0-100
- Strength scoring by minutes, with 90 minutes earning the full 20 points
- Nutrition scoring by protein grams, with the full target matched to current body weight
- Bronze, Silver, Gold, and Diamond rank tiers
- Champion rank for 96+ daily scores
- XP, leveling, streak, badges, challenge bonuses, and social activity feed
- Weekly score chart, monthly score chart, habit breakdown bars, leaderboard, challenges, score prediction, and weakness detector
- Today/yesterday editing window so accidental check-ins can be corrected without opening older history
- Weekly body progress check-ins for height, body weight, weight trend, and notes
- Weekly points/rank summary and monthly points/rank summary with a dedicated progress charts page
- Social-style challenges with challenge posts, likes, and complete actions that do not affect daily score
- Progress picture cards stored as local app assets
- AI coach-style feedback generated from recent performance trends

## Rank Tiers

- Bronze: 0-40
- Silver: 41-60
- Gold: 61-80
- Diamond: 81-95
- Champion: 96-100

## API

- `GET /api/dashboard` returns the enriched dashboard payload
- `PUT /api/today` saves today&apos;s or yesterday&apos;s habit check-in
- `PUT /api/body` saves the current weekly body progress check-in
- `POST /api/challenges` creates a social challenge post
- `PATCH /api/challenges/:id` likes or completes a challenge without changing habit score

## Notes

This version uses a local JSON store so it can run without installing packages. The API boundary is intentionally shaped so the store can be swapped for MongoDB, Firestore, or a JWT-protected user model later.
