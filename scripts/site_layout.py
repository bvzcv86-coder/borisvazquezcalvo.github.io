"""Shared navigation for the static site. Run directly after editing this file."""
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
SECTIONS = (
    ('/topics/', 'Research'), ('/publications/', 'Publications'),
    ('/projects/', 'Projects'), ('/teaching/', 'Teaching'),
    ('/talks/', 'Talks &amp; resources'), ('/about/', 'About'),
)
def header_for(route):
    links = []
    for path, label in SECTIONS:
        active = route.startswith(path) or (path == '/talks/' and route.startswith('/materials/'))
        state = ' aria-current="page"' if path == route else (' aria-current="location"' if active else '')
        links.append(f'<a href="{path}"{state}>{label}</a>')
    items = '\n'.join(links)
    return f'''<header><div class="container mast">
  <a class="brand" href="/" aria-label="Boris Vázquez-Calvo home">BVC<span>.</span></a>
  <nav aria-label="Main navigation"><div class="nav-links">{items}</div>
  <details class="mobile-menu"><summary>Menu</summary><div class="mobile-links">{items}
  <a href="/news/">News</a><a href="/materials/">Open materials</a><a href="#contact">Contact</a></div></details></nav>
  <a class="contact-link" href="#contact">Contact <span aria-hidden="true">↗</span></a>
</div></header>'''

FOOTER = '''<footer id="contact"><div class="container">
  <div class="footer-grid">
    <div><h2>Boris Vázquez-Calvo</h2><p>Ramón y Cajal Researcher in Language Education<br>University of Seville, Spain</p><a class="email" href="mailto:bvazquez1@us.es">bvazquez1@us.es</a></div>
    <div><h3>Academic profiles</h3><a href="https://orcid.org/0000-0001-8574-7848">ORCID</a><a href="https://openalex.org/authors/A5008800939">OpenAlex</a><a href="https://scholar.google.com/citations?user=qcOWEqgAAAAJ&amp;hl=en">Google Scholar</a><a href="https://www.researchgate.net/profile/Boris-Vazquez-Calvo">ResearchGate</a></div>
    <div><h3>More</h3><a href="/news/">News</a><a href="/materials/">Open materials</a><a href="/files/cv/boris-vazquez-calvo-en.pdf?v=20261231-navy">Academic CV (PDF)</a><a href="/files/cv/boris-vazquez-calvo-es.pdf?v=20261231-navy" lang="es">Currículum en español (PDF)</a></div>
  </div>
  <div class="footer-end"><span>© Boris Vázquez-Calvo</span><a href="#main-content">Back to top ↑</a></div>
</div></footer>'''

if __name__ == '__main__':
    for file in ROOT.rglob('index.html'):
        if any(part.startswith('.') for part in file.relative_to(ROOT).parts):
            continue
        path = '/' + file.relative_to(ROOT).as_posix().removesuffix('index.html')
        src = file.read_text()
        updated = re.sub(r'<header>.*?</header>', lambda m:header_for(path), src, count=1, flags=re.S)
        updated = re.sub(r'<footer\b.*?</footer>', lambda m:FOOTER, updated, count=1, flags=re.S)
        if updated != src:
            file.write_text(updated)
