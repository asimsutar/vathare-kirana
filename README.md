# Vathare Kirana

Plain HTML/CSS/JS app (no build step) hosted on GitHub Pages, with Supabase for login and database.

## Files
- index.html, css/styles.css, js/*.js: the app. Only js/config.js holds the Supabase URL and publishable key.
- sql/002_upgrade.sql: run once in the Supabase SQL Editor (live updates, safe stock changes).
- Keep the original setup SQL (tables, IDs, activity log, security rules) as sql/001_schema.sql for your records.

## Run locally
In IntelliJ: right-click index.html > Open in > Browser (do not double-click the file).

## Deploy
Commit and push to the main branch. GitHub Pages updates in 1-2 minutes. Hard refresh (Ctrl+Shift+R) to see changes.

## Safety
This repository is public. Only the Supabase URL and the publishable key may be in it.
Never commit the service_role key, the database password, or any Anthropic API key.
