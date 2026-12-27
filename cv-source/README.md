# CV source

`cv.html` is the source for `public/cv/William-Nasoni-CV.pdf`. Edit the HTML,
then regenerate the PDF — do not edit the PDF directly, or the two will drift.

To regenerate:

```sh
node cv-source/regenerate.cjs
```

The script picks the browser in this order: `CHROME_PATH`, `PW_CHROMIUM`, the
newest headless shell cached in `~/.cache/ms-playwright`
(`chromium_headless_shell-*`), then Playwright's own default. Only a headless
shell is allowed. Full Chrome writes its whole user-agent string into the PDF's
`/Creator`, so the script refuses it ("Creator ... not Chromium") and writes
nothing; `tests/unit/cv-pdf.edge.test.ts` expects `/Creator (Chromium)`.

It prints A4 with backgrounds and 13/13/14/14 mm margins, and writes
`public/cv/William-Nasoni-CV.pdf` plus `cv-source/pdf-source.sha256` (the
SHA-256 of the `cv.html` the PDF was built from). Commit both files.

Font requirement: `cv.html` asks for `Calibri, Carlito, ...`. On Linux install
Carlito (`sudo apt install fonts-crosextra-carlito`) before regenerating;
without it Chromium falls back to DejaVu Sans, which is wider and spills the
CV onto 3 pages. `tests/unit/cv-source.test.ts` fails if the PDF is not exactly
2 pages, does not embed Carlito, or if `pdf-source.sha256` no longer matches
`cv.html` (i.e. the HTML changed and the PDF was not regenerated).
