# Murad Hossen Raju | Portfolio

Static portfolio site for GitHub Pages (https://muradraju.github.io). All files sit in the top level of the repository. All text, publications and projects live in `content.json`.

| File | What it is |
|---|---|
| `index.html` | The public site |
| `style.css` | Site styles (colours and sizes are variables at the top) |
| `main.js` | Builds the page from `content.json`, including the thesis chart and filters |
| `content.json` | All content |
| `admin.html`, `admin.js`, `admin.css` | The content editor |
| `portrait.jpg`, `symposium-2026.jpg`, `favicon.svg`, `Murad_Hossen_Raju_CV.pdf` | Images and CV |
| `.nojekyll` | Optional; tells GitHub Pages to serve files as they are |

## Updating the site

**Option 1, the editor (easiest).** Open https://muradraju.github.io/admin.html, edit any section, then click **Publish to GitHub**. You need a fine-grained personal access token: GitHub > Settings > Developer settings > Personal access tokens > Fine-grained tokens > Generate new token. Select only this repository and set **Contents** to **Read and write**.

**Option 2, by hand.** In the editor, click **Download JSON**, then upload the downloaded `content.json` to the repository so it replaces the old one.

Photos and files uploaded through the editor are saved in an `assets/` folder. That is fine; the editor fills in the correct path.

## Sections and where to edit them

| On the site | In the editor |
|---|---|
| Intro, scrolling keyword strip, affiliations | Profile |
| Currently box | Current positions |
| Research themes and icons | Research themes |
| Field to policy diagram | Field to policy steps |
| Thesis ring chart | Key finding, Key finding: bars, Key finding: figures |
| Project cards and filters | Projects |
| Publications | Publications (type decides the group; DOI adds the link) |
| News and Writing | News, Writing |
| Outreach cards | Outreach (the first item with a photo is shown large) |
| Experience, Education, Service, Skills | Same names |

The four counters under the intro are counted automatically from Publications and Projects.

## Notes

- Citation counts are not shown, because Google Scholar does not allow other sites to read them.
- To preview on your computer, run `python -m http.server 8000` in this folder and open http://localhost:8000.
