# ETHEREA Journeys

**Curated Journeys. Created Around You.**

A fully static website for ETHEREA Journeys, ready to deploy on Cloudflare Pages.

No server. No Node.js. No database. Open `index.html` in a browser to run it.

## Files

```
etherea/
├── index.html
├── css/style.css
├── js/main.js
├── js/content.js
├── apps-script/ContentAPI.gs
├── content/
├── images/
└── README.md
```

## Run locally

Open `index.html` in any browser directly, or use a simple local server to avoid CORS on fonts:

```bash
# Python (if available)
python -m http.server 8080
# then open http://localhost:8080
```

## Deploy to Cloudflare Pages

1. Push this folder to a GitHub repository.
2. In Cloudflare Pages, create a new project, connect the repo.
3. Build command: *(none)*
4. Build output directory: `/` (or the folder name)
5. Deploy — done.

## Edit content

All editable content lives at the top of `js/main.js` inside `CONFIG`:

- `CONFIG.images` — swap hero + all image URLs
- `CONFIG.travelModes` — how you want to travel choices
- `CONFIG.experiences` — experience pillars
- `CONFIG.wellness` — wellness categories
- `CONFIG.destinations` — journey stories
- `CONFIG.form` — all form pill options

Change values in `CONFIG` only. The HTML does not need to change.

Journey Stories, Experiences and Wellness can also be edited from a separate Google Sheet. See `content/SETUP.md`. Until a content API URL is added, the site uses this hardcoded `CONFIG` content.

## Connect the form

Replace `submitForm()` in `js/main.js` with a real endpoint call:

```js
async function submitForm(data) {
  const response = await fetch("https://formspree.io/f/YOUR_ID", {
    method: "POST",
    body: data,
    headers: { Accept: "application/json" },
  });
  if (!response.ok) throw new Error("Submission failed");
  return response.json();
}
```

Works with Formspree, Cloudflare Forms, Google Apps Script, or any endpoint.

## Replace images

Each image in `CONFIG.images` has a `url` field. Replace with:
- A new Unsplash URL
- A relative path: `"images/hero.jpg"`
- Any hosted image URL
