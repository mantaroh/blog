import { isMap, parseDocument } from 'yaml';

export function parseFrontmatter(markdown, filename) {
  const match = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) throw new Error(`Missing YAML frontmatter in ${filename}.`);

  const document = parseDocument(match[1]);
  if (document.errors.length) {
    throw new Error(`Invalid YAML frontmatter in ${filename}: ${document.errors[0].message}`);
  }
  if (!isMap(document.contents) || typeof document.get('title') !== 'string') {
    throw new Error(`Frontmatter must contain a string title in ${filename}.`);
  }
  if (document.has('description') && typeof document.get('description') !== 'string') {
    throw new Error(`Frontmatter description must be a string in ${filename}.`);
  }
  return { document, body: markdown.slice(match[0].length) };
}

export function validateTranslation(source, translated, filename) {
  const original = parseFrontmatter(source, filename).document;
  const { document, body } = parseFrontmatter(translated, filename);
  const sourceKeys = original.contents.items.map(({ key }) => key.value).sort();
  const translatedKeys = document.contents.items.map(({ key }) => key.value).sort();
  if (JSON.stringify(sourceKeys) !== JSON.stringify(translatedKeys)) {
    throw new Error(`Translation changed frontmatter keys in ${filename}.`);
  }

  // Only human-language fields are translated; publishing metadata comes from the source.
  for (const { key } of original.contents.items) {
    if (!['title', 'description', 'tags'].includes(key.value)) {
      document.set(key.value, original.get(key.value, true));
    }
  }
  return `---\n${document.toString({ defaultStringType: 'QUOTE_DOUBLE' })}---\n${body}`;
}
