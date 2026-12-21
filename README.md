# GridWatch GH: Frontend

## Project Overview
It allows people to create an account, save their neighborhood and energy backup option (inverter, solar, generator, power bank or none), post live power updates, filter and confirm neighbors' reports, and bookmark tips. Admins can review reports, see platform metrics and publish advisories.

## Deployment Links & Repositories
- **Website(GitHub Pages):** https://kwaku-777.github.io/Gridwatch-Energy-monitoring-aid-frontend/
- **Frontend code(GitHub):** https://github.com/Kwaku-777/Gridwatch-Energy-monitoring-aid-frontend
- **Backend code(GitHub):** https://github.com/Kwaku-777/Gridwatch-Energy-monitoring-aid-

## Login Details
| Role | Email | Password |
| :--- | :--- | :--- |
| Admin | `admin@gmail.com` | `admin12345` |
| Regular user | `labrat@gmail.com` | `password123` |

Regular accounts can be used, just that the only way to be an admin is to use the credentials provided.

## Pages
| Page | Purpose | File |
| :--- | :--- | :--- |
| `index.html` | Live feed with area summary and filters | `js/feed.js` |
| `report.html` | Post a power status report | `js/report.js` |
| `tips.html` | Safety & energy tips with filter and bookmarks | `js/tips.js` |
| `auth-login.html`, `auth-register.html` | Log in and sign up area | `js/auth.js` |
| `profile.html` | Edit profile, bookmarks, and your reports | `js/profile.js` |
| `admin.html` | Metrics, report moderation, and advisories (admin only part) | `js/admin.js` |

## Feature Checklist       Ability To:
- ✅ Register and log in, with logout
- ✅ Edit neighbourhood, city and backup power setup, and view an area summary
- ✅ Post live power updates
- ✅ Filter reports by area, status and recency
- ✅ Confirm reports from neighbors and not your own
- ✅ Browse, search and bookmark safety tips, and manage bookmarks on the profile page
- ✅ Admin panel: platform metrics, verify/unverify and delete reports, post, edit and delete advisories
- ✅ Admin page is hidden from users in the browser

## How to Run on Your Computer
1. Download or clone this repository and open the `gridwatch-frontend` folder  in VS Code.
2. In `js/api.js`, set `API_BASE_URL` to `http://localhost:3003` for a local backend, or leave the Render link to use the live API.
3. Right-click `index.html` and choose Open with Live Server or click the Go Live button.

## AI Accountability & Attribution Log
| AI tool | What it helped with | What I checked or changed |
| :--- | :--- | :--- |
| Claude  | Provided the idea for how to fragment the files instead of making it one large on in order to make tracking errors easier(`api.js`, `navbar.js`, `feed.js`, `report.js`, `tips.js`, `auth.js`, `profile.js`, `admin.js`)  | Modified the various files with any necessary additional information and tested them |
| Claude  | Gave an initial idea for the layout of the CSS | Modified the initial code to include all necessary information, chose the colors and look, and checked the look on different screen sizes |
| Claude  | Helped with the render setup | Pushed the repository, enabled GitHub Pages, set the backend's allowed origin, and confirmed the live site loads data from the Render API |

**Personal Reflection:** I had initially ran into a small problem of dividing what the user could see as compared to the admin. Luckily it was not that much if a problem when I sat down to think about it, I decided to keep the admin page out of the rest of them.
