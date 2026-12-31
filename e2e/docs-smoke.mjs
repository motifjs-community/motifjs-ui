// Real-browser checks over the built docs site: axe-core on every page in light and dark, then every
// e2e/checks/*.mjs — what jsdom cannot show. Run `npm run docs:build` first. Not CI-gated: it needs a local Chrome.
//
//   npm run e2e                     every page with axe, then every check
//   npm run e2e:slow                every check with the processor slowed down four times
//   npm run e2e -- 05 dropdown      the checks numbered 05 and those with "dropdown" in their name
//
// Both whole rounds pass before a release. The slow one shows what only a busy or an old machine does; there the
// limits of speed (`speed` in a check: frame rates, durations) are told, not held against it.
//
// Options:
//   --slow[=n]   slows the processor down n times (4)
//   --jobs=n     checks run side by side, each in a browser of its own (3); those that measure speed or use the
//                clipboard run alone, after the others
//   --limit=n    minutes a check may take (10): one that hangs fails then, and the round goes on
//   --base=url   a site that is running already, in place of the build in apps/docs/dist
// Env (all optional):
//   CHROME_PATH  path to Chrome (default: the installed one)
//   PW_CORE      path to playwright-core (default: resolved from node_modules)
//   DIST         the docs build (default: apps/docs/dist)
//   PORT         preview port (default: a free one)
import { spawn, spawnSync } from 'node:child_process';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createServer } from 'node:net';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { useTheme } from './theme.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = resolve(root, process.env.DIST ?? 'apps/docs/dist');
const args = process.argv.slice(2);
const option = (name) => args.find((a) => a === `--${name}` || a.startsWith(`--${name}=`));
const valueOf = (name, otherwise) => option(name)?.split('=').slice(1).join('=') || otherwise;
const names = args.filter((a) => !a.startsWith('--'));
const slow = option('slow') ? Number(valueOf('slow', 4)) : 1;
const jobs = Number(valueOf('jobs', 3));
const limit = Number(valueOf('limit', 10));
const stop = (text) => {
  console.error(text);
  process.exit(1);
};
const unknown = args.find((a) => a.startsWith('--') && !/^--(slow|jobs|limit|base)(=|$)/.test(a));
if (unknown) stop(`Unknown option ${unknown}: --slow[=n], --jobs=n, --limit=n, --base=url.`);
if (!(slow >= 1) || !(jobs >= 1)) stop('--slow and --jobs take a number, 1 or more.');
// In milliseconds a limit has to fit the timer, which else ends at once.
if (!(limit > 0 && limit * 60_000 <= 2 ** 31 - 1)) stop('--limit takes a number of minutes, more than 0 and at most 35791.');

const require = createRequire(import.meta.url);
const pwPath = process.env.PW_CORE ?? 'playwright-core';
let chromium;
try {
  ({ chromium } = require(pwPath));
} catch {
  try {
    ({ chromium } = await import(pathToFileURL(pwPath).href));
  } catch {
    stop(`No playwright-core at "${pwPath}": install it, or give its path in PW_CORE.`);
  }
}
const axeSource = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

const files = readdirSync(join(root, 'e2e', 'checks')).filter((f) => f.endsWith('.mjs')).sort();
const wanted = names.length ? files.filter((f) => names.some((n) => (/^\d+$/.test(n) ? f.startsWith(`${n}-`) : f.includes(n)))) : files;
for (const n of names) if (!files.some((f) => (/^\d+$/.test(n) ? f.startsWith(`${n}-`) : f.includes(n)))) stop(`No check is called "${n}".`);
// Every page of the site, from its page list. Axe finds the same on a slow machine.
const paths = names.length || slow > 1 ? [] : [...readFileSync(join(root, 'apps/docs/app/pages.ts'), 'utf8').matchAll(/path: '\/([^']*)'/g)].map((m) => m[1]);

/** The last change of a file under `dir` that goes into the docs build. */
function changed(dir) {
  let last = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (/^(dist|node_modules|generated|__.*)$|\.test\.tsx?$/.test(entry.name)) continue;
    const path = join(dir, entry.name);
    last = Math.max(last, entry.isDirectory() ? changed(path) : statSync(path).mtimeMs);
  }
  return last;
}

// Vite preview over the build, or the site given.
let base = valueOf('base', '');
let server = null;
let serverSaid = '';
const killServer = () => {
  if (!server) return;
  try {
    if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(server.pid), '/T', '/F'], { stdio: 'ignore' });
    else server.kill('SIGTERM');
  } catch {}
  server = null;
};
process.on('exit', killServer);
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => process.exit(1));
if (base) base = base.replace(/\/*$/, '/');
else {
  const built = statSync(join(dist, 'index.html'), { throwIfNoEntry: false })?.mtimeMs ?? 0;
  if (built < Math.max(changed(join(root, 'src')), changed(join(root, 'apps/docs')))) stop('The docs build is missing or older than the source: run `npm run docs:build` first.');
  const port = await new Promise((done) => {
    const probe = createServer()
      .on('error', (e) => stop(`Port ${process.env.PORT} cannot be used: ${e.message}`))
      .listen(Number(process.env.PORT ?? 0), 'localhost', () => {
        const { port: free } = probe.address();
        probe.close(() => done(free));
      });
  });
  base = `http://localhost:${port}/`;
  server = spawn(process.execPath, [join(root, 'node_modules', 'vite', 'bin', 'vite.js'), 'preview', 'apps/docs', '--outDir', dist, '--port', String(port), '--strictPort', '--bypass-lock'], { cwd: root, stdio: ['ignore', 'ignore', 'pipe'] });
  server.stderr.on('data', (text) => (serverSaid += text));
}
for (let i = 0; ; i++) {
  if (server && server.exitCode !== null) stop(`The preview server did not start:\n${serverSaid}`);
  try {
    if ((await fetch(base, { signal: AbortSignal.timeout(1000) })).ok) break;
  } catch {}
  if (i === 60) stop(`Nothing answers at ${base}.`);
  await new Promise((r) => setTimeout(r, 250));
}

let passed = 0;
const failures = [];
const slower = [];
// A wait that a check started and did not get to await fails on its own, and would end the round: it is one more failure.
process.on('unhandledRejection', (e) => {
  const from = /[\\/]checks[\\/]([^\\/]+\.mjs:\d+)/.exec(e?.stack)?.[1] ?? 'a check';
  const text = `${from}: a wait left behind failed — ${String(e).slice(0, 600)}`;
  failures.push(text);
  console.log(`FAIL  ${text}`);
});

/**
 * The boxes of several elements at one moment, to compare where they are. Read one after another they are of different
 * moments: Chrome scrolls smoothly to what the keyboard focuses, and the page may move between two reads.
 */
const boxes = async (...locs) => {
  const handles = await Promise.all(locs.map((loc) => loc.elementHandle()));
  return handles[0].evaluate((_, els) => els.map((el) => el.getBoundingClientRect().toJSON()), handles);
};

/** Runs one part in a page of its own (its own storage, clock and scripts) and prints what it found together. */
async function run(browser, name, part) {
  const lines = [];
  // What a part that was stopped still finds is not counted.
  let over = false;
  const check = (text, ok, extra = '') => {
    if (over) return;
    if (ok) passed++;
    else failures.push(`${name}: ${text}${extra ? ` — ${extra}` : ''}`);
    lines.push(`${ok ? 'PASS' : 'FAIL'}  ${text}${extra ? ` — ${extra}` : ''}`);
  };
  // A limit of speed: a slowed machine is told what it reached.
  const speed = (text, ok, extra = '') => {
    if (over) return;
    if (ok || slow === 1) return check(text, ok, extra);
    slower.push(`${name}: ${text}${extra ? ` — ${extra}` : ''}`);
    lines.push(`SLOW  ${text}${extra ? ` — ${extra}` : ''}`);
  };
  // The checks read the docs in English, whatever the machine's language.
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, locale: 'en-US' });
  const pageErrors = [];
  page.on('pageerror', (e) => pageErrors.push(String(e)));
  // MotifJS reports misuse (an effect that keeps triggering itself, a lifecycle error) on the console.
  const motifNotes = [];
  page.on('console', (m) => {
    if ((m.type() === 'warning' || m.type() === 'error') && /\[motifjs\]|MJX\d/.test(m.text())) motifNotes.push(`${new URL(page.url()).pathname}: ${m.text().slice(0, 160)}`);
  });
  const started = Date.now();
  let timer;
  const late = new Promise((_, fail) => (timer = setTimeout(() => fail(new Error(`stopped: still running after ${limit} min`)), limit * 60_000)));
  const work = async () => {
    if (slow > 1) await (await page.context().newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: slow });
    await part({ page, base, check, speed, slow, axeSource, box: (loc) => loc.evaluate((el) => el.getBoundingClientRect().toJSON()), boxes });
  };
  try {
    await Promise.race([work(), late]);
  } catch (e) {
    check('ran to the end', false, String(e).slice(0, 600));
  } finally {
    clearTimeout(timer);
  }
  check('no uncaught page errors', pageErrors.length === 0, pageErrors.slice(0, 3).join(' | '));
  check('no MotifJS warnings', motifNotes.length === 0, motifNotes.slice(0, 3).join(' | '));
  over = true;
  // Its own contexts too, which a part that was stopped leaves open.
  await Promise.all(browser.contexts().map((c) => c.close().catch(() => {})));
  console.log(`== ${name} (${((Date.now() - started) / 1000).toFixed(1)} s)\n${lines.join('\n')}`);
}

/** Takes the parts of `queue` one after another, in `count` browsers side by side. */
async function runAll(queue, count) {
  const left = [...queue];
  const work = async () => {
    const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' });
    try {
      for (let next = left.shift(); next; next = left.shift()) await run(browser, ...next);
    } finally {
      await browser.close();
    }
  };
  await Promise.all(Array.from({ length: Math.min(count, left.length) }, work));
}

const axeOn = (path) => [
  `axe /${path}`,
  async ({ page, check }) => {
    await page.goto(base + path, { waitUntil: 'load' });
    await page.waitForTimeout(300);
    await page.addScriptTag({ content: axeSource });
    for (const theme of ['light', 'dark']) {
      // The color transitions end first; axe snapshots styles early in its run.
      await useTheme(page, theme);
      const violations = await page.evaluate(async () => (await window.axe.run(document)).violations.map((v) => v.id));
      check(`axe clean on /${path} (${theme})`, violations.length === 0, violations.join(', '));
    }
  },
];
const checkOf = (file) => [file, async (tools) => (await import(pathToFileURL(join(root, 'e2e', 'checks', file)).href)).default(tools)];
// What measures speed needs the machine to itself, and the clipboard is one for all browsers.
const alone = (file) => /check, speed\b|clipboard|Control\+[cvx]'/i.test(readFileSync(join(root, 'e2e', 'checks', file), 'utf8'));

const begun = Date.now();
await runAll([...paths.map(axeOn), ...wanted.filter((f) => !alone(f)).map(checkOf)], jobs);
await runAll(wanted.filter(alone).map(checkOf), 1);
killServer();

if (slower.length) console.log(`\nUnder the limit of speed on a machine ${slow} times slower (${slower.length}):\n${slower.join('\n')}`);
if (failures.length) console.log(`\nFailed (${failures.length}):\n${failures.join('\n')}`);
const minutes = ((Date.now() - begun) / 60_000).toFixed(1);
console.log(`\n${failures.length ? 'E2E FAILED' : 'E2E OK'}: ${passed} passed, ${failures.length} failed${slower.length ? `, ${slower.length} slow` : ''}, ${minutes} min`);
process.exit(failures.length ? 1 : 0);
