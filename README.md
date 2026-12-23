# ReLife | Recycling & Alternative Fuels

**ريلايف لمعالجة المخلفات وإعادة التدوير وإنتاج الوقود البديل**

ReLife’s bilingual corporate website shows how the company processes waste in Egypt, recovers materials for recycling and prepares alternative fuels for industry. Visitors can explore plant operations, browse projects and products, and contact the team about a specific service.

[Arabic home](index.html) · [English home](en/index.html)

## Run locally

The site uses HTML, CSS and vanilla JavaScript. It runs directly from a static web server without a build step or package installation.

From the directory containing `index.html`, start a local server with Python 3.

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

On Windows, use `py -m http.server 8000 --bind 127.0.0.1` if Python is installed through the Windows launcher.

Open [Arabic](http://127.0.0.1:8000/) or [English](http://127.0.0.1:8000/en/) in a browser. Press **Ctrl+C** in the terminal to stop the server.

## Explore the site

- **Home** opens in Arabic with a right-to-left layout. The language switch takes visitors to the corresponding English page.
- **Inside the plant** combines a photo gallery with an interactive 3D cube. The cube uses WebGL and falls back to a software renderer when WebGL is unavailable.
- **Services, products and projects** explain the treatment process, recovered materials and industrial applications.
- **About, sustainability and investors** cover the company’s history, leadership, environmental work and investor information.
- **Contact, terms and privacy** provide enquiry options and site policies.

> **Contact form** — Submitting a valid enquiry opens a draft in the visitor’s email app using `mailto:`. The visitor must send the message from that app. The website has no server-side email service or enquiry database.

## Maintain the project

| Path | Purpose |
| --- | --- |
| `*.html` | Ten Arabic pages, including the default `index.html` |
| `en/*.html` | Matching English pages with left-to-right layouts |
| `assets/site.css` and `assets/site.js` | Shared styles, navigation, accordions, partner carousel and contact form |
| `assets/future.css` and `assets/future.js` | Homepage hero effects and plant gallery |
| `assets/cube.js` | Cube rendering and pointer interaction |
| `assets/media/`, `assets/team/`, `assets/partners/` | Site photography, portraits and partner logos |
| `assets/fonts/` | Local Manrope and Noto Sans Arabic fonts and their licenses |

Update both language files when changing a page. Navigation and footer markup are repeated across pages. Keep asset paths relative, using `assets/` in Arabic pages and `../assets/` in English pages.

## Upload to GitHub

1. Extract the website archive and put this `README.md` beside `index.html`.
2. Create an empty repository. Choose a private repository if the site is still under review.
3. Upload the ten root HTML files, `README.md`, and the complete `assets/` and `en/` folders. Preserve their names and directory structure.
4. Commit the files and check that `index.html` appears at the repository root.

## Deploy and verify

To publish an approved release, serve the repository root from a static host such as [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site). For branch-based deployment, select the branch containing the site and the `/ (root)` folder.

Before sharing the live URL, check the following on desktop and mobile.

- [ ] Open the homepage and switch languages on an interior page.
- [ ] Open and close the plant gallery, rotate the cube and test the mobile menu.
- [ ] Expand and collapse the process steps and drag the partner carousel.
- [ ] Verify that images and fonts load from both language paths.
- [ ] Check the recipient and message in a test enquiry draft without sending it.
