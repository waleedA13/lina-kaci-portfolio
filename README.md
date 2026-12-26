# Lina Kaci's portfolio

Open `index.html` in a browser, or upload the folder to any static host. There is nothing to install.
`python3 build.py` packs everything into one file, `dist/lina-kaci-portfolio.html`.

| To change | Edit |
|---|---|
| Resume text, cat speech (`data-says`) | `index.html` |
| The resume page | `resume.html`, and replace `lina-kaci-resume.pdf` so the saved copy matches |
| Colors, type sizes, spacing | `css/tokens.css` |
| Page layout and breakpoints | `css/layout.css` |
| One toy | its own `.js` and `.css` pair in `toys/` |
| Cat coats and poses | `js/lib/cats.js` |

Toys register themselves by name in `Portfolio.toys` and are placed with `data-toy="name"`.
They use the shared helpers in `js/` and never each other, so one can be removed by deleting its
two files, its two tags and its `data-toy` element in `index.html`.
