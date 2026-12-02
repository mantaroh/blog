import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { parseFrontmatter, validateTranslation } from './frontmatter.mjs';
import { sourceFiles } from './post-files.mjs';
import { postId } from '../../src/utils/post-id.mjs';

const source = '---\ntitle: 原題\ndescription: 説明\npubDate: 2026-11-17\nupdatedDate: 2026-11-18\ndraft: false\ntags: [心理学]\n---\n本文\n';

test('uses identical route IDs for composed and decomposed Japanese names', () => {
  const entry = '2026-12-01-ドイツ圏の-vps-サービス-hetzner-とcontabo.md';
  assert.equal(postId({ entry: entry.normalize('NFD') }), entry.replace(/\.md$/, ''));
  assert.equal(postId({ entry }), postId({ entry: entry.normalize('NFD') }));
  assert.equal(postId({ entry: 'Notes/My Post!/index.md' }), 'notes/my-post');
  assert.equal(postId({ entry, data: { slug: 'Custom/ドイツ' } }), 'Custom/ドイツ');
});

test('rejects the unquoted colon that broke the production build', () => {
  const invalid = source.replace('title: 原題', 'title: Fast & Slow No. 1: Availability Heuristic');
  assert.throws(() => validateTranslation(source, invalid, 'broken.md'), /Invalid YAML.*broken.md/);
});

test('keeps translated strings, body, and source publishing metadata', () => {
  const body = '# Notes\n\n```js\nconst x = "a: b";\n```\n![image](/images/a.png)\n';
  const translated = source.replace('title: 原題', 'title: "Fast & Slow No. 1: Availability Heuristic"')
    .replace('description: 説明', 'description: \'A "quote": and # hash\'')
    .replace('心理学', 'Psychology').replaceAll('2026-11-17', '2030-01-01')
    .replaceAll('2026-11-18', '2030-01-02').replace('draft: false', 'draft: true')
    .replace('本文\n', body);
  const output = validateTranslation(source, translated, 'valid.md');
  const parsed = parseFrontmatter(output, 'valid.md');
  assert.equal(parsed.document.get('title'), 'Fast & Slow No. 1: Availability Heuristic');
  assert.equal(parsed.document.get('description'), 'A "quote": and # hash');
  assert.equal(parsed.document.get('pubDate'), '2026-11-17');
  assert.equal(parsed.document.get('updatedDate'), '2026-11-18');
  assert.equal(parsed.document.get('draft'), false);
  assert.deepEqual(parsed.document.toJS().tags, ['Psychology']);
  assert.equal(parsed.body, body);
});

test('rejects missing, duplicate, and mistyped frontmatter fields', () => {
  assert.throws(() => validateTranslation(source, '# Body only', 'missing.md'), /Missing YAML/);
  assert.throws(() => validateTranslation(source, source.replace('draft: false\n', ''), 'keys.md'), /changed frontmatter keys/);
  assert.throws(() => validateTranslation(source, source.replace('title: 原題', 'title: 123'), 'type.md'), /string title/);
  assert.throws(() => validateTranslation(source, source.replace('title: 原題', 'title: 原題\ntitle: Duplicate'), 'duplicate.md'), /Invalid YAML/);
});

test('supports CRLF and multiline descriptions', () => {
  const translated = source.replace('description: 説明', 'description: >-\n  First line:\n  second line').replaceAll('\n', '\r\n');
  const parsed = parseFrontmatter(validateTranslation(source, translated, 'crlf.md'), 'crlf.md');
  assert.equal(parsed.document.get('description'), 'First line: second line');
  assert.equal(parsed.body, '本文\r\n');
});

test('finds Unicode filenames in push diffs and manual retries', async () => {
  const cwd = await mkdtemp(path.join(os.tmpdir(), 'blog-translation-'));
  const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  try {
    git('init');
    git('config', 'user.name', 'Translation Test');
    git('config', 'user.email', 'test@example.invalid');
    git('config', 'core.quotepath', 'true');
    git('commit', '--allow-empty', '-m', 'Initial');
    const before = git('rev-parse', 'HEAD');
    const filename = 'src/content/blog/2026-12-01-ドイツ圏の VPS.md';
    await mkdir(path.join(cwd, 'src/content/blog'), { recursive: true });
    await writeFile(path.join(cwd, filename), source);
    git('add', '.');
    git('commit', '-m', 'Japanese post');
    const env = { EVENT_NAME: 'push', BEFORE_SHA: before, AFTER_SHA: 'HEAD' };
    assert.deepEqual(sourceFiles(env, cwd), [filename]);
    assert.deepEqual(sourceFiles({ EVENT_NAME: 'workflow_dispatch', SOURCE_PATH: filename }, cwd), [filename]);
    assert.throws(() => sourceFiles({ SOURCE_PATH: '../not-a-post.md' }, cwd), /Not a tracked/);
  } finally {
    assert.equal(path.dirname(path.resolve(cwd)), path.resolve(os.tmpdir()));
    assert.ok(path.basename(cwd).startsWith('blog-translation-'));
    await rm(cwd, { recursive: true, force: true });
  }
});
