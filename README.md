# Traditional Home — Design Gallery

A responsive, image-first house design gallery built with plain HTML, CSS and JavaScript. No framework, database or paid service required.

## Preview locally
Open `index.html` in a browser. For best results, use VS Code Live Server or run:
`python -m http.server 8000`
Then visit `http://localhost:8000`.

## Add your images
1. Put your images inside `assets/images/` (WebP or JPG recommended).
2. Open `js/gallery-data.js`.
3. Replace each `add-your-...-image.webp` path with the matching filename.
4. To add more designs, copy an item object and give it a unique `id`.

Example:
`{id:22,floor:"ground",room:"Hall",title:"Hall — Design 2",image:"assets/images/hall-design-02.webp"}`

Supported floor values: `ground`, `first`, `exterior`.
Room names should match the filter labels in `js/gallery-data.js`.

## Publish free using GitHub Pages
1. Create a GitHub account and a **public** repository named `traditional-home`.
2. Upload all files and folders from this project (keep the folder structure).
3. In the repository, open **Settings → Pages**.
4. Under Build and deployment, select **Deploy from a branch**.
5. Select branch `main` and folder `/ (root)`, then Save.
6. Wait for deployment. Your public link will look like:
   `https://YOUR-USERNAME.github.io/traditional-home/`

## Notes
- The site is static and free to host on GitHub Pages.
- Anyone with the link can view it; do not upload private documents or personal information.
- Google Fonts are used for typography; the site still has fallback fonts if unavailable.
- The starter gallery includes image path placeholders. Replace them with your actual house design images before publishing.
