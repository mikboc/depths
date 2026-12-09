#!/usr/bin/env node
// Fails when a CSS custom property is defined outside tokens.css, or when var()
// names one that tokens.css doesn't define. Runs in the pre-commit hook.
//
// Usage: node tools/check-css-tokens.mjs [--tokens <file>] [path ...]
// Defaults: --tokens dom-client/src/styles/tokens.css, path "." (the whole repo).
// Files come from git (tracked and untracked, minus .gitignore), so build
// output, node_modules and other worktrees are never scanned. No dependencies.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { extname, relative, resolve } from 'node:path';
import process from 'node:process';

const args = process.argv.slice(2);
let tokensPath = 'dom-client/src/styles/tokens.css';
const paths = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--tokens') tokensPath = args[++i];
  else paths.push(args[i]);
}
if (paths.length === 0) paths.push('.');
const tokensFile = resolve(tokensPath);
const display = (file) => relative(process.cwd(), file).replaceAll('\\', '/');

const SCAN = new Set(['.css', '.scss', '.html', '.ts']);
const NAME = '--[A-Za-z0-9_-]+';

// Definitions: "--x:" in a declaration or style string, "--x" as a quoted object
// key, setProperty('--x', ...), [style.--x] bindings and @property --x.
const DEFINITIONS = [
  new RegExp(`(?<![\\w-])(${NAME})\\s*:(?!:)`, 'g'),
  new RegExp(`['"\`](${NAME})['"\`]\\s*:`, 'g'),
  new RegExp(`setProperty\\(\\s*['"\`](${NAME})`, 'g'),
  new RegExp(`\\[style\\.(${NAME})\\]`, 'g'),
  new RegExp(`@property\\s+(${NAME})`, 'g'),
];
// Uses: var(--x ...). A name that runs into ${ or ' + is built at runtime and can't be checked.
const USE = new RegExp(`var\\(\\s*(${NAME})(\\$\\{|['"\`]\\s*\\+)?`, 'g');

function listFiles() {
  const out = execFileSync(
    'git',
    ['ls-files', '-z', '--cached', '--others', '--exclude-standard', '--', ...paths],
    { encoding: 'utf8' },
  );
  return [...new Set(out.split('\0'))]
    .filter((file) => file && SCAN.has(extname(file)))
    .map((file) => resolve(file))
    .filter((file) => existsSync(file));
}

// Blank out comments but keep newlines, so reported line numbers stay right.
const blank = (match) => match.replace(/[^\n]/g, ' ');
function stripComments(text, ext) {
  let out = text.replace(/\/\*[\s\S]*?\*\//g, blank);
  if (ext === '.html') return out.replace(/<!--[\s\S]*?-->/g, blank);
  if (ext === '.ts') {
    out = out.replace(
      /(^|[^:'"`\\])\/\/[^\n]*/g,
      (match, before) => before + blank(match.slice(before.length)),
    );
  }
  return out;
}

const lineOf = (text, index) => text.slice(0, index).split('\n').length;

function scan(file) {
  const text = stripComments(readFileSync(file, 'utf8'), extname(file));
  const defs = [];
  for (const re of DEFINITIONS) {
    for (const m of text.matchAll(re)) defs.push({ name: m[1], line: lineOf(text, m.index) });
  }
  const uses = [];
  for (const m of text.matchAll(USE)) {
    uses.push({ name: m[1], line: lineOf(text, m.index), dynamic: Boolean(m[2]) });
  }
  return { defs, uses };
}

if (!existsSync(tokensFile)) {
  process.stderr.write(`CSS tokens: ${display(tokensFile)} not found.\n`);
  process.exit(1);
}

const defined = new Set(scan(tokensFile).defs.map((d) => d.name));
const files = listFiles();
const errors = [];

for (const file of files) {
  const { defs, uses } = scan(file);
  const found = [];
  if (file !== tokensFile) {
    for (const d of defs) found.push([d.line, `${d.name} is defined outside tokens.css`]);
  }
  for (const u of uses) {
    if (u.dynamic) {
      found.push([
        u.line,
        `var(${u.name}...) builds a token name at runtime; name the token in full`,
      ]);
    } else if (!defined.has(u.name)) {
      found.push([u.line, `${u.name} is not defined in tokens.css`]);
    }
  }
  found.sort((a, b) => a[0] - b[0]);
  for (const [line, message] of found) errors.push(`${display(file)}:${line}  ${message}`);
}

if (errors.length) {
  process.stderr.write(`CSS tokens: ${errors.length} problem(s) in ${files.length} files\n`);
  process.stderr.write(errors.map((e) => `  ${e}\n`).join(''));
  process.stderr.write(
    `\nDefine every custom property in ${display(tokensFile)}, and use only the ones defined there.\n`,
  );
  process.exit(1);
}
process.stdout.write(
  `CSS tokens: ${files.length} files clean, ${defined.size} tokens defined in ${display(tokensFile)}.\n`,
);
