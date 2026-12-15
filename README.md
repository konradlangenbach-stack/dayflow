# DAYFLOW

Responsive Light-Premium planner web app prototype.

## Features
- Responsive layout for desktop, tablet and mobile
- Time-aware subtle gradient (morning / midday / afternoon / evening)
- Daily schedule with add-entry dialog
- To-do list with priorities and completion state
- Weekly overview, goals and notes
- Notes saved locally in the browser
- Basic PWA manifest and service worker

## Run locally
Open `index.html` in a browser, or serve the folder with a static server:

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000.

## Current prototype limitations
Schedule and task data are currently held in memory and reset on reload. Notes are saved in local browser storage. Cross-device sync, accounts, a cloud database, editing/deleting events, recurring events and robust offline support are planned next steps.

## Deploy
Can be deployed as a static site using GitHub Pages, Netlify or Vercel.