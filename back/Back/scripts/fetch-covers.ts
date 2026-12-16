/**
 * Downloads a real cover image for every book in books.json.
 *
 * For each book: fetch `sourceUrl` (a product page on an Iranian bookstore), read the
 * `og:image` meta tag (fallback: the first product image), download it, resize to
 * 400px wide JPEG (q80) and save it as public/covers/<slug>.jpg.
 *
 * Usage:  npm run fetch:covers            (only books whose cover is missing)
 *         npm run fetch:covers -- --force (re-download everything)
 *
 * Transport is the system `curl`: some stores serve an incomplete TLS certificate
 * chain that Node's fetch rejects, and a shared cookie jar keeps the stores happy.
 * Requests are sequential and spaced out on purpose to stay polite.
 */
import { execFile } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import sharp from 'sharp';

interface BookRecord {
  slug: string;
  title: string;
  sourceUrl: string;
}

const exec = promisify(execFile);
const ROOT = path.resolve(__dirname, '..');
const BOOKS_FILE = path.join(ROOT, 'src/infrastructure/data/books.json');
const COVERS_DIR = path.join(ROOT, 'public/covers');
const COOKIE_JAR = path.join(tmpdir(), 'bookstore-fetch-covers.cookies');
const USER_AGENT =
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
const DELAY_MS = 2500;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const curl = async (url: string, referer?: string): Promise<Buffer> => {
  const args = ['-sS', '-L', '--fail', '-m', '40', '-A', USER_AGENT, '-c', COOKIE_JAR, '-b', COOKIE_JAR];
  if (referer) args.push('-e', referer);
  const { stdout } = await exec('curl', [...args, url], { encoding: 'buffer', maxBuffer: 64 * 1024 * 1024 });
  return stdout;
};

const decodeEntities = (s: string) => s.replace(/&amp;/g, '&').replace(/&#x2F;/g, '/');

const findImageUrl = (html: string, pageUrl: string): string | null => {
  const og =
    html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i) ??
    html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i);
  const fallback = html.match(/<img[^>]+class=["'][^"']*(?:product|main)[^"']*["'][^>]+src=["']([^"']+)["']/i);
  const found = og?.[1] ?? fallback?.[1];
  return found ? new URL(decodeEntities(found), pageUrl).href : null;
};

/** iranketab serves og:image through a 225x330 thumbnail proxy; ask for a larger one. */
const upgradeThumbnail = (url: string): string => url.replace(/\/img\/\d+x\d+\?/, '/img/600x880?');

const downloadCover = async (book: BookRecord): Promise<void> => {
  const html = (await curl(book.sourceUrl)).toString('utf8');
  const imageUrl = findImageUrl(html, book.sourceUrl);
  if (!imageUrl) throw new Error('no og:image / product image found on page');

  let image: Buffer;
  try {
    image = await curl(upgradeThumbnail(imageUrl), book.sourceUrl);
    await sharp(image).metadata();
  } catch {
    image = await curl(imageUrl, book.sourceUrl);
  }

  await sharp(image)
    .resize({ width: 400, withoutEnlargement: false })
    .jpeg({ quality: 80, mozjpeg: true })
    .toFile(path.join(COVERS_DIR, `${book.slug}.jpg`));
};

const main = async () => {
  const force = process.argv.includes('--force');
  const books: BookRecord[] = JSON.parse(readFileSync(BOOKS_FILE, 'utf8'));
  mkdirSync(COVERS_DIR, { recursive: true });

  const failures: Array<{ slug: string; reason: string }> = [];
  let downloaded = 0;
  let skipped = 0;

  for (const [i, book] of books.entries()) {
    const target = path.join(COVERS_DIR, `${book.slug}.jpg`);
    if (!force && existsSync(target)) {
      skipped++;
      continue;
    }
    try {
      await downloadCover(book);
      downloaded++;
      console.log(`[${i + 1}/${books.length}] ok    ${book.slug}`);
    } catch (err) {
      const reason = err instanceof Error ? err.message.split('\n')[0] ?? 'error' : String(err);
      failures.push({ slug: book.slug, reason });
      console.log(`[${i + 1}/${books.length}] FAIL  ${book.slug}: ${reason}`);
    }
    await sleep(DELAY_MS);
  }

  console.log(`\nDownloaded: ${downloaded}  Skipped (already present): ${skipped}  Failed: ${failures.length}`);
  for (const f of failures) console.log(`  - ${f.slug}: ${f.reason}`);
  if (failures.length) process.exitCode = 1;
};

main();
