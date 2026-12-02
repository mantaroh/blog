import { execFileSync } from 'node:child_process';

const SOURCE_DIR = 'src/content/blog';

export function sourceFiles(env = process.env, cwd = process.cwd()) {
  const args = env.EVENT_NAME === 'push' && env.BEFORE_SHA && !/^0+$/.test(env.BEFORE_SHA)
    ? ['diff', '--name-only', '-z', '--diff-filter=AM', env.BEFORE_SHA, env.AFTER_SHA || 'HEAD', '--', SOURCE_DIR]
    : ['ls-files', '-z', SOURCE_DIR];
  // NUL delimiters keep Unicode names and embedded whitespace intact.
  const files = execFileSync('git', args, { encoding: 'utf8', cwd })
    .split('\0')
    .filter((file) => file.endsWith('.md'));

  if (env.SOURCE_PATH) {
    if (!files.includes(env.SOURCE_PATH)) {
      throw new Error(`Not a tracked Japanese Markdown post: ${env.SOURCE_PATH}`);
    }
    return [env.SOURCE_PATH];
  }
  return files;
}
