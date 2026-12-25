# Astro migration preview

This branch builds a static Astro site at the same URLs as the published site.
The branch preview does not change the GitHub Pages publishing source.

```sh
npm ci
npm run check
npm run build
npm run verify
npm run preview
```

Use an even-numbered Node.js release supported by Astro (22.23.4 or newer)
and Python 3 for the parity check. The build stages the existing public files
and emits the preview into `dist/`.

The shared navigation and layout, homepage research explorer, and archive
are Astro components. The remaining pages reuse their published, curated
HTML bodies and metadata through one route template. Publication detail
pages have reading and citation links next to the author and venue block.
The TypeScript interactions preserve a readable archive and native disclosures
if JavaScript is unavailable. The Astro router handles page transitions and
selective prefetching while pages still build as independent HTML documents.

`publications.json` remains the source of bibliographic data, topic assignments
and citation counts. The existing weekly job is unchanged in this branch.
Before production cutover, configure GitHub Pages to publish `dist/` through
GitHub Actions. Make the citation job rebuild and deploy Astro after it saves
updated data, since a push by the default GitHub Actions token does not start
a separate deployment workflow. Check a citation refresh through to the
public archive as part of the cutover. Rollback is to the existing branch
publication source. No DNS or canonical URL changes are needed.
