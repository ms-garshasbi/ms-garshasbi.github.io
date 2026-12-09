# ms-garshasbi.github.io

Personal academic website: plain HTML/CSS/JS with no build step. GitHub Pages serves it as is.

## Deploy
1. Copy everything in this folder into the root of the `ms-garshasbi.github.io` repo, replacing the old files. Include the hidden `.nojekyll` file.
2. Delete `assets/style1.css` from the repo if it is still there. (The old `projects.html` gets replaced by the new one.)
3. Commit and push. The site updates in about a minute.
4. In Google Search Console, submit `https://ms-garshasbi.github.io/sitemap.xml`.

## Site map
- `index.html`: home page (name, photo, biography, research interests)
- `research.html`: publications (menu label "Publications") (`publications.html` now forwards here)
- `thesis.html`: PhD thesis and master's thesis
- `talks.html`: talks and posters
- `projects.html`: projects, the ECSP-Sim simulator, and honors & awards (`software.html` now forwards here)
- `teaching.html` and `teaching/*.html`: DRL lectures and the two interactive demos
- `experience.html`, `contact.html`, `404.html`

## Ready-made hidden blocks
These are already in the HTML as comments (`<!-- … -->`). To show one, fill it in and delete the `<!--` and `-->` around it. Search the file for the word in CAPITALS.

| What | File | Search for |
|---|---|---|
| CV button | `index.html`, `experience.html` | `cv.pdf` (also upload `cv.pdf` to the repo root) |
| Bachelor's / master's sentences in the home-page biography | `index.html` | `BACHELOR'S`, `MASTER'S` |
| PhD thesis title, supervisors, defence, DiVA | `thesis.html` | `THESIS TITLE` |
| Master's thesis | `thesis.html` | `MASTER'S THESIS` |
| Student supervision | `research.html` | `SUPERVISION` |
| "Open to opportunities" badge | `index.html` | `Open to research` |
| Honors & awards | `projects.html` | `HONORS` |
| Poster PDF | `talks.html` | `posters/` |
| Colloquium slides | `talks.html` | `talks/` |
| New talk | `talks.html` | `Add new talks` |
| Reviewing / service | `research.html` | `ACADEMIC SERVICE` |
| Education | `experience.html` | `EDUCATION` |
| AWS Student Builder Group | `teaching.html` | `LEADERSHIP` |
| DRL lecture slides | `teaching.html` | `drl-lecture` |
| Zenodo DOI for the simulator | `projects.html` | `ZENODO` |
| ORCID | footer of every page | `ORCID` |
| Personal email | `contact.html` | `Personal email` |
| Visitor counter (GoatCounter) | every page `<head>` | `goatcounter` |

## Everyday edits
- **News:** in `index.html`, add a `<li>` at the top of the `<ul class="news">` list.
- **New paper:** in `research.html`, copy one `<article class="pub" …>…</article>` block. Set `data-type` (journal, conference or preprint), `data-date` (YYYY-MM-DD, used for sorting) and `data-q` (1 = Q1, 2 = Q2, 3 = CORE B, 4 = CORE C, 5–6 = unranked, 9 = preprint), and the small quality label in `<span class="qtag">`.
- Bump "Last updated" in the footers and `<lastmod>` in `sitemap.xml` after larger changes.
