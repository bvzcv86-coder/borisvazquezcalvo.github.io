import archive from '../../publications.json';
import curated from '../../publication-pages.json';

export interface Publication {
  title: string;
  year: string;
  authors: string;
  venue: string;
  doi?: string;
  citations?: number;
  citations_updated_at?: string;
  crossref_citations?: number;
  crossref_updated_at?: string;
  scholar_publication_id: string;
  scholar_url?: string;
  status?: string;
  page_url?: string;
  open_url?: string;
  eprint_url?: string;
  topics: string[];
  reference?: { slug: string; type: string };
}

interface Definition {
  id: string;
  slug: string;
  short_title: string;
  summary: string;
  kind: string;
  pdf?: string;
  publisher_pdf?: string;
  remote_pdf?: string;
  repository?: string;
}

export const publications = archive.publications as Publication[];
export const topics = [...new Set(publications.flatMap((p) => p.topics))].sort();
export const years = [...new Set(publications.map((p) => p.year))].sort().reverse();
export const definitions = new Map((curated.publications as Definition[]).map((paper) => [paper.id, paper]));
export const details = publications.filter((paper) => paper.page_url && definitions.has(paper.scholar_publication_id));
export const scholarProfile = archive.profile_url;
export const metrics = archive.metrics;
export const verifiedAt = archive.updated_at;
const existingTopicKeys: Record<string, string> = {
  'Informal digital language learning': 'informal-learning',
  'Language teacher education': 'teacher-education',
  'Fandom and fan translation': 'fandom-translation',
  'AI and language technologies': 'language-technologies',
};
export const topicKey = (label: string) =>
  existingTopicKeys[label] ?? label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const topicUrl = (label: string) => '/publications/?' + new URLSearchParams({ topic: label }) + '#all-publications';

export const topicCards = [
  ['Informal digital language learning', 'How learners build skills, interests, and identities outside lessons.'],
  ['Language teacher education', 'How current and future teachers develop their practice.'],
  ['Fandom and fan translation', 'Language and literacy practices in fan communities.'],
  ['Digital literacies', 'Reading, writing, and making meaning online.'],
  ['AI and language technologies', 'AI, machine translation, and other tools for language work.'],
  ['Social media and video games', 'Literacy and learning on platforms and in games.'],
  ['Language teaching and learning', 'Teaching practices, materials, and classroom research.'],
  ['Digital research methods', 'Ways to investigate the digital dimensions of educational practice.'],
] as const;

const homeExamples: Record<string, string[]> = {
  'Informal digital language learning': ['ldfaerwXgEUC', '2osOgNQ5qMEC'],
  'Language teacher education': ['k_IJM867U9cC', '70eg2SAEIzsC'],
  'Fandom and fan translation': ['4DMP91E08xMC', 'qxL8FJ1GzNcC'],
  'Digital literacies': ['iH-uZ7U-co4C', 'QIV2ME_5wuYC'],
  'AI and language technologies': ['70eg2SAEIzsC', 'YOwf2qJgpHMC'],
  'Social media and video games': ['d1gkVwhDpl0C', 'eQOLeE2rZwMC'],
  'Language teaching and learning': ['4JMBOYKVnBMC', 'qjMakFHDy7sC'],
  'Digital research methods': ['ZeXyd9-uunAC'],
};

export function examples(topic: string) {
  const eligible = publications.filter((paper) => paper.topics.includes(topic));
  const featured = (homeExamples[topic] ?? []).flatMap((id) =>
    eligible.filter((paper) => paper.scholar_publication_id.endsWith(':' + id)));
  return featured.length ? featured : eligible.slice(0, 2);
}

function safeUrl(url?: string) {
  return url?.startsWith('https://') || (url?.startsWith('/') && !url.startsWith('//')) ? url : undefined;
}

const types: Record<string, string> = {
  article: 'Journal article', incollection: 'Book chapter', chapter: 'Book chapter',
  book: 'Book', phdthesis: 'Doctoral thesis', techreport: 'Report',
};

export function describe(paper: Publication) {
  const definition = definitions.get(paper.scholar_publication_id);
  const doi = paper.doi ? 'https://doi.org/' + paper.doi : undefined;
  const text = safeUrl(definition?.pdf || definition?.publisher_pdf || definition?.remote_pdf);
  const open = text || safeUrl(paper.eprint_url || paper.open_url || definition?.repository);
  const reference = definition?.slug || paper.reference?.slug;
  if (!reference) throw new Error(`Missing reference files for ${paper.title}`);
  return {
    title: paper.title,
    shortTitle: definition?.short_title || paper.title,
    summary: definition?.summary,
    url: paper.page_url || doi || safeUrl(paper.scholar_url) || scholarProfile,
    doi, open, reference,
    type: types[definition?.kind || paper.reference?.type || ''] || 'Publication',
    access: open
      ? { href: open, label: text || paper.eprint_url ? 'Read PDF' : 'Read open copy' }
      : doi ? { href: doi, label: 'View at publisher' }
      : paper.status !== 'Forthcoming'
        ? { href: `mailto:bvazquez1@us.es?subject=${encodeURIComponent('Copy request: ' + paper.title)}`, label: 'Request a copy' }
        : undefined,
  };
}

export function citation(paper: Publication) {
  const title = /[.!?]$/.test(paper.title) ? paper.title : paper.title + '.';
  return [`${paper.authors} (${paper.year}). ${title}`, paper.venue ? paper.venue.replace(/\.$/, '') + '.' : '',
    paper.doi ? 'https://doi.org/' + paper.doi : ''].filter(Boolean).join(' ');
}

export function dateLabel(iso?: string) {
  return iso ? new Intl.DateTimeFormat('en-GB', {
    timeZone: 'UTC', day: 'numeric', month: 'short', year: 'numeric',
  }).format(new Date(iso)) : '';
}
