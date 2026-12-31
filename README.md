# Boris Vázquez-Calvo’s academic website

The publication archive includes 17 selected works with readable research pages,
verified reading links, citation metadata and RIS/BibTeX downloads. Six papers have
unchanged, licensed PDF copies with optional previews. The recent AI article also
has reference downloads; its PDF is not hosted while access conditions apply.
The article on social media, learner autonomy, and algorithmic awareness has a
research page with a link to the publisher's open PDF.

To update a research summary or a verified access link, edit
`publication-pages.json`. Bibliographic details remain in `publications.json`.
Then regenerate the pages and reference files:

```sh
python scripts/build_publication_pages.py
python scripts/render_publications.py
python scripts/build_home_research.py
```

Keep creator names and editor roles as printed in the source publication. Follow
the publisher's recommended citation year and explain online and issue dates
when they differ.
Add hosted PDFs only after checking distribution terms, preserve the original
file and supply its source and licence. The full archive offers one RIS and one BibTeX download per publication and a collection in each format. For a work without a dedicated page, add its structured bibliography under `reference` in `publications.json`. Regenerate with `python scripts/render_publications.py` and commit the generated files in `files/references/` alongside the archive.

The weekly citation workflow preserves
these curated fields and renders only the archive region.

The homepage explorer uses the same curated publication and citation data. Edit
the topic lists in `scripts/build_home_research.py` to change the selection. Its
topic links and citation disclosures work without JavaScript; the optional
script switches views in place and retains the selected topic in the URL.
Archive topics are assigned in `publications.json`. Tag a work by its main
subject and any substantial overlap. Use language teacher education for
work on teachers’ learning or professional practice, and distinguish informal
learning from structured teaching. The homepage highlights link three questions to the relevant papers. The archive supports shareable searches with q, topic and year parameters.

**Language learning, teaching, and digital practices.**

Static HTML website served by GitHub Pages at https://borisvazquezcalvo.com.

The six primary links are Research, Publications, Projects, Teaching, Talks & resources and About. The mobile menu uses native details, so it remains accessible without JavaScript. News, CVs, open materials and academic profiles are also in the footer.

Edit section HTML directly. To change the shared header and footer, edit scripts/site_layout.py and run python scripts/site_layout.py. The main stylesheet is assets/site.css. The static OpenAlex ranking text in About and the homepage describes the 2026 edition of Aguillo's dataset, separate from the live citation archive.

## Publication maintenance

`publications.json` is the curated source. Publisher metadata, DOI links, topic
tags and permitted open-access links are maintained there. Scholar identities
allow citation updates to preserve corrected titles and publication years.

Run with Python 3.11 or later (standard library only):

```
python scripts/update_scholar.py
python scripts/update_crossref.py
python scripts/render_publications.py
```

The weekly GitHub workflow tries Scholar and independently refreshes Crossref
counts for DOI records. Scholar may block GitHub runner IPs with HTTP 403; that
failure preserves the last successful Scholar snapshot. Each source and its
verification date are displayed separately. Crossref has different coverage
from Scholar and its counts must never be labelled as Scholar counts.

The renderer writes only the marked publication region and its sitemap date,
leaving the rest of the page editable. The full archive is readable without
JavaScript; optional JavaScript adds search and year/topic filters.

The AI article is linked through its DOI and publisher; its PDF is not served
by this website. The permitted Language Learning & Technology PDF remains.

GitHub Pages serves the `main` branch root. The workflow commits updated JSON,
rendered HTML and sitemap, then explicitly requests and verifies a Pages build.
