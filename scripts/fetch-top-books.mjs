import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const OUTPUT_PATH = path.resolve('src/data/topBooks.json');
const TARGET_COUNT = 1000;

// Starter titles to skip so we don't duplicate the 12 hero starter books
const STARTER_TITLES = new Set([
  'dune',
  'project hail mary',
  'atomic habits',
  'the creative act: a way of being',
  'the creative act',
  '1984',
  'nineteen eighty-four',
  'sapiens: a brief history of humankind',
  'sapiens',
  'the design of everyday things',
  'tomorrow, and tomorrow, and tomorrow',
  'deep work',
  'meditations',
  'kafka on the shore',
  'piranesi',
]);

function workKeyToUuid(workKey) {
  const hex = crypto.createHash('sha256').update(workKey).digest('hex');
  // Format as valid RFC4122-shaped UUID with version 4 & variant 8
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    `4${hex.slice(13, 16)}`,
    `8${hex.slice(17, 20)}`,
    hex.slice(20, 32),
  ].join('-');
}

function pickCategory(subjects = []) {
  const joined = subjects.slice(0, 20).join(' | ').toLowerCase();
  if (/science fiction|sci-fi|dystopi|space opera|cyberpunk/.test(joined)) return 'Sci-Fi';
  if (/fantasy|magic|dragons|wizards/.test(joined)) return 'Fantasy';
  if (/mystery|detective|thriller|crime|suspense/.test(joined)) return 'Mystery & Thriller';
  if (/self-help|personal growth|habits|productivity|success|motivation/.test(joined))
    return 'Productivity & Growth';
  if (/business|economics|finance|investing|management|entrepreneur|leadership/.test(joined))
    return 'Business & Finance';
  if (/psychology|mental health|behavior|cognitive/.test(joined)) return 'Psychology';
  if (/philosophy|stoic|ethics|logic/.test(joined)) return 'Philosophy';
  if (/biography|autobiography|memoir/.test(joined)) return 'Biography & Memoir';
  if (/history|historical|world war|civilization/.test(joined)) return 'History';
  if (/science|physics|biology|astronomy|mathematics|technology|computer/.test(joined))
    return 'Science & Tech';
  if (/romance|love stories/.test(joined)) return 'Romance';
  if (/young adult|juvenile|children/.test(joined)) return 'Young Adult';
  if (/horror|gothic|ghost/.test(joined)) return 'Horror';
  if (/classic|literature/.test(joined)) return 'Classics';
  if (/nonfiction|non-fiction/.test(joined)) return 'Nonfiction';
  return 'Fiction';
}

function pickBestIsbn(isbns = []) {
  if (!Array.isArray(isbns)) return null;
  const clean13 = isbns.find((x) => /^97[89]\d{10}$/.test(String(x)));
  if (clean13) return String(clean13);
  const clean10 = isbns.find((x) => /^\d{9}[\dXx]$/.test(String(x)));
  return clean10 ? String(clean10) : null;
}

async function fetchPage(page) {
  const url = `https://openlibrary.org/search.json?q=language:eng&sort=readinglog&limit=100&page=${page}&fields=key,title,author_name,first_publish_year,isbn,cover_i,subject`;
  const res = await fetch(url, {
    headers: { 'User-Agent': 'MokurokuCatalogBuilder/1.0 (https://github.com/acidki/Mokuroku)' },
  });
  if (!res.ok) {
    throw new Error(`Open Library page ${page} failed: HTTP ${res.status}`);
  }
  return res.json();
}

async function main() {
  const seenKeys = new Set();
  const seenTitles = new Set(STARTER_TITLES);
  const books = [];

  for (let page = 1; page <= 18 && books.length < TARGET_COUNT; page += 1) {
    console.log(`Fetching Open Library popular books page ${page} (collected ${books.length}/${TARGET_COUNT})...`);
    const data = await fetchPage(page);
    const docs = data?.docs || [];
    if (docs.length === 0) break;

    for (const doc of docs) {
      if (books.length >= TARGET_COUNT) break;
      const workKey = doc.key;
      const title = (doc.title || '').trim();
      const author = Array.isArray(doc.author_name) ? doc.author_name[0]?.trim() : '';
      const coverId = doc.cover_i;

      if (!workKey || !title || !author || !coverId) continue;

      const normTitle = title.toLowerCase();
      if (seenKeys.has(workKey) || seenTitles.has(normTitle)) continue;
      // Skip non-ASCII spam or overly long catalog-artifact titles
      if (title.length > 120) continue;

      seenKeys.add(workKey);
      seenTitles.add(normTitle);

      books.push({
        id: workKeyToUuid(workKey),
        t: title,
        a: author,
        y: doc.first_publish_year || null,
        c: pickCategory(doc.subject || []),
        i: pickBestIsbn(doc.isbn),
        cid: coverId,
        k: workKey,
      });
    }

    // Polite delay between requests
    await new Promise((r) => setTimeout(r, 350));
  }

  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(books), 'utf8');
  const sizeKb = (fs.statSync(OUTPUT_PATH).size / 1024).toFixed(1);
  console.log(`Saved ${books.length} books to ${OUTPUT_PATH} (${sizeKb} KB).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
