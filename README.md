# Md Majabul Islam – Portfolio Website

Static multi-page portfolio (plain HTML, CSS and JavaScript). No build step, works on GitHub Pages as is.

## Pages
- `index.html` – home (hero, stats)
- `about.html`, `experience.html`, `skills.html`, `projects.html`, `certifications.html`, `contact.html`
- `assets/css/style.css` – all styling (light/dark theme, responsive)
- `assets/js/main.js` – mobile menu, theme toggle, scroll animations, counters
- `assets/img/` – profile photo and project screenshots
- `assets/docs/` – CV PDF used by the "Download CV" buttons, plus its editable source `cv-source.html`

## Run locally (localhost)
Double-click **`start-local.bat`**. It opens http://localhost:8000 in your browser.
It needs Python (or Node.js). Stop the server by closing the black window.

Manual way, from this folder in a terminal:
```
python -m http.server 8000
```
VS Code users can also use the "Live Server" extension (right-click `index.html` → Open with Live Server).

## Publish on GitHub Pages
1. On GitHub, create a **public** repo named `Md-Majabul-Islam.github.io` (empty, no README).
2. In this folder, open a terminal and run:
   ```
   git init
   git add .
   git commit -m "Portfolio website"
   git branch -M main
   git remote add origin https://github.com/Md-Majabul-Islam/Md-Majabul-Islam.github.io.git
   git push -u origin main
   ```
3. On GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / `(root)` → Save**.
4. After 1–2 minutes the site is live at **https://md-majabul-islam.github.io**

To update later: edit files, then `git add . && git commit -m "Update" && git push`.

(No Git? Use GitHub Desktop, or on the repo page click **Add file → Upload files** and drag in everything from this folder.)

## To do
- Four project cards on `projects.html` still show a placeholder instead of a screenshot.
  Save a screenshot in `assets/img/projects/` and replace that card's `<div class="placeholder">…</div>`
  with `<img src="assets/img/projects/your-file.png" alt="…" loading="lazy" />`.
