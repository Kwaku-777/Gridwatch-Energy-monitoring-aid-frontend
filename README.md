# GridWatch GH — Frontend

**Community Power Outage Log & Backup Planner** · CS3139 Web Technologies · Question 1 (60 marks)
Semantic HTML + CSS + vanilla JavaScript (no framework). Backend repo: `gridwatch-backend`.

## 1. Project Overview
Residents log live power status for their neighbourhood, confirm each other's reports, read and bookmark safety/energy guides, and edit their location & backup-power profile. Admins moderate reports, publish advisories and see platform metrics.

| Page | Purpose |
|---|---|
| `index.html` | Live feed, filters (area/status/recency), area summary, confirm reports |
| `report.html` | Post a power status report (login required) |
| `tips.html` | Safety & Energy Tips: search, category filter, bookmark |
| `auth-login.html` / `auth-register.html` | Account access (+ demo account buttons) |
| `profile.html` | Edit profile, bookmarked guides, my reports |
| `admin.html` | Admin only: metrics, verify/delete reports, publish/edit/delete advisories |
| `js/api.js` | **Single `API_BASE_URL`**, fetch wrapper, session helpers |
| `js/navbar.js` `feed.js` `auth.js` `report.js` `profile.js` `tips.js` `admin.js` | one module per page |

## 2. Deployment Links
| | URL |
|---|---|
| Frontend (GitHub Pages) | `https://YOUR-USERNAME.github.io/gridwatch-frontend/` ← replace |
| Backend (Render) | `https://YOUR-SERVICE.onrender.com` ← replace |
| Backend health | `https://YOUR-SERVICE.onrender.com/health` |

## 3. Login Details (demo only)
- User: `testuser@example.com` / `password123`
- Admin: `admin@gridwatch.gh` / `admin12345`

The login page has "Fill demo user / admin" buttons.

## 4. Feature Checklist
- [x] **Accounts (15):** register, login/logout, set city/neighbourhood/backup, edit profile, view own reports & bookmarks
- [x] **Feed (15):** post report (area, status, duration/notes, timestamp); filter by area, status, recency
- [x] **Community (15):** confirm/upvote (no duplicates; un-confirm allowed), Tips page with search/filter/bookmark, area summary on feed
- [x] **Admin (15):** role-guarded page, verify/unverify & delete reports, publish/edit/delete advisories, metrics (total reports, active outage areas, users)
- [x] User-supplied text is HTML-escaped (XSS-safe); responsive layout; accessible labels/ARIA live regions

## 5. Installation / Running locally
1. Start the backend (see backend README) on `http://localhost:3003`.
2. Confirm `js/api.js` has `const API_BASE_URL = "http://localhost:3003";`
3. Serve this folder with any static server (needed so `fetch`/CORS use a real origin):
   ```bash
   npx serve -l 5500 .        # or: python3 -m http.server 5500
   ```
   then open `http://localhost:5500`. The backend allows `localhost:5500`, `127.0.0.1:5500`, `:3000`, `:8080` by default; add others via `CORS_ORIGINS`.

## 6. Deploy to GitHub Pages
1. In `js/api.js` change **the one line**: `const API_BASE_URL = "https://YOUR-SERVICE.onrender.com";`
2. Push to GitHub → repo **Settings → Pages → Deploy from branch → `main` / root**.
3. Add the Pages **origin** (`https://YOUR-USERNAME.github.io`, no repo path, no trailing slash) to `CORS_ORIGINS` in the Render service and redeploy.
4. Open the Pages URL. If requests fail: check the browser console for a CORS error (origin mismatch) and wait ~30 s for the free Render service to wake.

Note: all links are relative (`index.html`, `js/api.js`) so the site works under the `/gridwatch-frontend/` sub-path.

## 7. AI Accountability & Attribution Log
| AI tool | Task | What I verified / modified myself |
|---|---|---|
| Claude (Anthropic) | Refactored the starter HTML/CSS, wrote `tips.html`, JS modules, CSS for cards/tables/admin | _e.g. tested every page in the browser; fixed ____ _ |
| _add others_ | _…_ | _…_ |

**Personal reflection (2–3 sentences, your own words):**
> _Describe one bug or design choice you resolved yourself — e.g. the dark header colour leaking into card headers, or why the admin guard is on both frontend and backend._

I am accountable for every line submitted.
