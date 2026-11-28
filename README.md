# Murad Hossen Raju | Portfolio

A static portfolio site for GitHub Pages. All content lives in one file, `data/content.json`. You can edit it by hand or through the built-in editor at `/admin.html`.

```
index.html          the public site
admin.html          the content editor (add, edit, reorder, delete)
data/content.json   all text, publications, experience, links
css/style.css       site styles (design tokens at the top of the file)
DESIGN.md           design system and handoff spec
css/admin.css       editor styles
js/main.js          renders the site from content.json
js/admin.js         the editor
assets/             CV, favicon, and any photo you upload
.nojekyll           tells GitHub Pages to serve files as they are
```

## 1. Put it on GitHub Pages

1. Create a GitHub account if you do not have one. Your free address depends on the repository name:
   - Repository named `YOUR-USERNAME.github.io` gives `https://YOUR-USERNAME.github.io/` (recommended).
   - Any other name, for example `portfolio`, gives `https://YOUR-USERNAME.github.io/portfolio/`.
2. Create the repository (Public), then click **Add file > Upload files** and drag in everything inside this folder, including `.nojekyll`, `data/`, `css/`, `js/` and `assets/`. Commit.
3. Go to **Settings > Pages**. Under *Build and deployment* choose **Deploy from a branch**, branch **main**, folder **/ (root)**, and save.
4. Wait about a minute and open your address.

## 2. Set up the editor (one time)

The editor commits changes straight to your repository, so it needs a GitHub token. Without the token nobody can change your site, even if they find the editor page.

1. GitHub > your avatar > **Settings > Developer settings > Personal access tokens > Fine-grained tokens > Generate new token**.
2. Name: `portfolio editor`. Expiration: your choice (90 days or 1 year).
3. Repository access: **Only select repositories** and pick your portfolio repository.
4. Permissions > Repository permissions > **Contents: Read and write**. Leave everything else as it is.
5. Generate, then copy the token (it starts with `github_pat_`). GitHub shows it only once.

## 3. Add, edit or delete content

1. Open `https://YOUR-USERNAME.github.io/admin.html` (or `/portfolio/admin.html`).
2. Pick a section on the left: Profile, Updates, Publications, Experience, and so on.
3. **Add** with the `+ Add` button, open any item to edit it, and use **Move up / Move down / Duplicate / Delete**. A deleted item can be restored with **Undo** for a few seconds.
4. Click **Publish to GitHub**, fill in your username, repository name, branch (`main`) and token, and commit. The live site updates in about a minute.

Your unpublished edits are kept as a draft in the browser, so closing the tab does not lose them.

Other options in the editor:
- **Upload** next to Photo or CV sends the file into `assets/` and fills in the path. Publish afterwards.
- **Download JSON** saves `content.json` so you can upload it to `data/` by hand instead of using a token.
- **Import JSON** loads a saved copy.

Tick *Remember token* only on your own computer.

### Common edits

- **A manuscript gets accepted.** In Publications, change its *Type* from *Manuscript under review* to *Journal article*, fill in the volume and DOI, and publish. It moves to the Published group by itself.
- **Replace the portrait.** Profile > Portrait photo > Upload. Use a 4:5 portrait of at least 600 by 750 pixels.
- **Add news.** News > + Add. You can attach a photo to any item.
- **Add an opinion piece or blog post.** Writing > + Add, and paste the post link.
- **Change the key finding.** Key finding, Key finding: bars and Key finding: figures. Add a third bar (for example, surface area) once you want to show that result. Clear the title to hide the block.
- **New CV.** Profile > CV file > Upload, then publish.
- **Show phone number.** Settings > Show phone number on site.

## 4. Preview on your computer

The page loads `content.json` with JavaScript, so double-clicking `index.html` will not work. From this folder run:

```
python -m http.server 8000
```

and open `http://localhost:8000`.

## 5. Change colours or fonts

The colours are CSS variables at the top of `css/style.css` (`--accent` is the cobalt blue, `--mark` the highlighter). The typeface is Schibsted Grotesk, loaded from Google Fonts in `index.html`. DESIGN.md lists every token and component.

## Notes

- Citation counts are not shown, because Google Scholar does not allow other sites to read them. The Scholar link is in the contact section.
- The editor page has `noindex` set so search engines skip it.
