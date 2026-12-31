#!/usr/bin/env python3
"""Render the homepage research explorer from the curated publication records."""

import json

from build_publication_pages import ROOT, archive_topic_url, citation, esc, full_name

HIGHLIGHTS = {
    "fan-translation-games-anime-fanfiction": (
        "How do fans defend a translation?",
        "When players challenged a game translator’s wording, he turned to dictionaries to explain his choices. Readers of fanfiction were more interested in discussing the plot."),
    "memes-and-identity-language-teacher-education": (
        "Who sees teaching as a calling?",
        "In 777 memes by 84 future teachers, pedagogy students often portrayed teaching as a calling. Linguistics students wrote more about job prospects and classroom anxieties."),
    "ai-is-like-fire": (
        "When is AI a trusted assistant?",
        "In 17 interviews, language teachers described AI as a threat to fair assessment, a puzzle they struggled to understand, and an assistant whose work needed checking."),
}

TOPICS = (
    ("highlights", "Highlights", tuple(HIGHLIGHTS)),
    ("informal-learning", "Informal digital language learning", (
        "language-learners-social-media-engagement-autonomy-and-algorithmic-awareness",
        "informal-digital-learning-english-review",
        "learning-korean-tiktok-youtube",
    )),
    ("teacher-education", "Language teacher education", (
        "memes-and-identity-language-teacher-education",
        "ai-is-like-fire",
    )),
    ("fandom-translation", "Fandom and fan translation", (
        "fan-translation-games-anime-fanfiction",
        "guerrilla-fan-translation",
        "catalan-identity-fan-translation",
    )),
    ("digital-literacies", "Digital literacies", (
        "digital-literacies-spanish-language-teaching",
        "untangling-the-web",
    )),
    ("language-technologies", "AI and language technologies", (
        "ai-is-like-fire",
        "machine-translation-secondary-schools",
    )),
)


def reading_link(publication, definition):
    pdf = definition.get("pdf") or definition.get("publisher_pdf") or definition.get("remote_pdf")
    if pdf:
        return "Read PDF", pdf
    if definition.get("repository"):
        return "Read repository copy", definition["repository"]
    return "View at publisher", "https://doi.org/" + publication["doi"]


def paper_card(publication, definition, topic_key):
    read_label, read_url = reading_link(publication, definition)
    slug = definition["slug"]
    cite_id = f"home-citation-{topic_key}-{slug}"
    reference = "/files/references/" + slug
    title = esc(definition["short_title"])
    finding = esc(definition["findings"][0])
    if topic_key == "highlights":
        title, finding = map(esc, HIGHLIGHTS[slug])
    creators = esc(", ".join(full_name(person) for person in definition["creators"]))
    return f'''        <article class="home-paper">
          <div class="home-paper-heading">
            <h4><a href="{esc(publication["page_url"])}">{title}</a></h4>
            <p>{finding}</p>
            <p class="home-paper-creators">{creators} · {esc(publication["year"])}</p>
          </div>
          <div class="home-paper-actions">
            <a class="button primary" href="{esc(read_url)}" aria-label="{read_label}: {title}">{read_label}</a>
            <details class="home-cite citation-section">
              <summary class="button" aria-label="Cite: {title}">Cite</summary>
              <div class="home-cite-panel">
                <p class="home-citation">{citation(publication, definition, formatted=True)}</p>
                <div class="home-cite-actions">
                  <button class="button copy-citation" type="button" data-citation="{cite_id}" hidden>Copy citation</button>
                  <a class="button" href="{reference}.ris" download aria-label="Save RIS reference: {title}">RIS</a>
                  <a class="button" href="{reference}.bib" download aria-label="Save BibTeX reference: {title}">BibTeX</a>
                </div>
                <p class="copy-status" role="status" aria-live="polite"></p>
                <label class="citation-fallback" for="{cite_id}" hidden>Select and copy this citation:</label>
                <textarea class="citation-fallback" id="{cite_id}" readonly hidden>{esc(citation(publication, definition))}</textarea>
              </div>
            </details>
          </div>
        </article>'''


def build():
    publications = json.loads((ROOT / "publications.json").read_text())["publications"]
    by_id = {p["scholar_publication_id"]: p for p in publications}
    definitions = json.loads((ROOT / "publication-pages.json").read_text())["publications"]
    by_slug = {d["slug"]: d for d in definitions}
    topics = []
    panels = []
    short = {'informal-learning':'Informal learning', 'teacher-education':'Teacher education','fandom-translation':'Fandom', 'language-technologies':'Language technologies'}
    for key, title, slugs in TOPICS:
        topics.append(f'      <a class="research-topic" href="#research-{key}">{esc(short.get(key, title))}</a>')
        cards = []
        for slug in slugs:
            definition = by_slug[slug]
            publication = by_id[definition["id"]]
            if key != "highlights" and title not in publication["topics"]:
                raise ValueError(f"{slug} is not classified under {title}")
            cards.append(paper_card(publication, definition, key))
        more = "" if key == "highlights" else f'<p class="research-panel-more"><a href="{esc(archive_topic_url(title))}">All publications on this topic</a></p>'
        panels.append(f'''    <section class="research-panel" id="research-{key}" aria-labelledby="research-title-{key}">
      <h3 id="research-title-{key}">{esc(title)}</h3>
{chr(10).join(cards)}
      {more}
    </section>''')
    return "\n".join([
        '    <nav class="research-topics" aria-label="Research topics">',
        *topics,
        '    </nav>',
        '    <p class="sr-only" id="research-status" role="status" aria-live="polite"></p>',
        *panels,
    ])


def main():
    path = ROOT / "index.html"
    original = path.read_text()
    start = "    <!-- HOME_RESEARCH:START -->"
    end = "    <!-- HOME_RESEARCH:END -->"
    if original.count(start) != 1 or original.count(end) != 1:
        raise ValueError("The homepage must contain one pair of research rendering markers.")
    before, remaining = original.split(start, 1)
    _, after = remaining.split(end, 1)
    updated = before + start + "\n" + build() + "\n" + end + after
    if updated != original:
        path.write_text(updated)


if __name__ == "__main__":
    main()
