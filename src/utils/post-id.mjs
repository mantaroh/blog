import { slug } from 'github-slugger';

// Use the same Unicode form for content IDs, generated routes, and public links.
export function postId({ entry, data = {} }) {
  if (data.slug) return String(data.slug).normalize('NFC');
  return entry.replace(/\.md$/, '').normalize('NFC')
    .split(/[\\/]/).map((segment) => slug(segment)).join('/').replace(/\/index$/, '');
}
