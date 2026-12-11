import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();
const DOMAIN = 'https://digibuild-solutions.com';
const GSC_META = '<meta name="google-site-verification" content="HvKOWm2HOJs8gT8NH6YOB4YpwQ8wSsTO8or5FkzGZG0" />';

const BANNED_PATTERNS = [
  /LOD\s*400/i,
  /\bCOBie\b/i,
  /\bSolibri\b/i,
  /\bC#/i,
  /10\+\s*years/i,
  /60\+\s*projects/i,
  /zero\s+clashes/i,
  /clash-free/i,
  /100%\s*ISO/i,
  /portfolio\.pdf/i,
  /\bNEOM\b/i,
  /\bLusail\b/i,
  /King Abdulaziz/i,
  /Robot Structural/i,
  /Constructibility Sign-Off/i,
  /Senior BIM Manager/i
];

const failures = [];

function decodeHtml(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function collectFiles(dir, exts, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) collectFiles(full, exts, out);
    else if (exts.includes(path.extname(entry.name).toLowerCase())) out.push(full);
  }
  return out;
}

function routeToFile(route) {
  if (route === '/' || route === '') return path.join(ROOT, 'index.html');
  const clean = route.replace(/^\/+/, '');
  return path.join(ROOT, clean, clean.endsWith('.html') ? '' : 'index.html');
}

// 1. Verify sitemap.xml & robots.txt
const sitemapPath = path.join(ROOT, 'sitemap.xml');
const robotsPath = path.join(ROOT, 'robots.txt');

if (!fs.existsSync(sitemapPath)) {
  failures.push('Missing sitemap.xml');
} else {
  const sitemapXml = fs.readFileSync(sitemapPath, 'utf8');
  const locs = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].trim());
  if (locs.length === 0) failures.push('sitemap.xml contains no <loc> URLs');

  for (const loc of locs) {
    if (!loc.startsWith(DOMAIN)) {
      failures.push(`sitemap.xml <loc> does not start with ${DOMAIN}: ${loc}`);
      continue;
    }
    const route = loc.slice(DOMAIN.length) || '/';
    const fp = routeToFile(route);
    if (!fs.existsSync(fp)) {
      failures.push(`Sitemap route missing file: ${loc} -> expected ${path.relative(ROOT, fp)}`);
    }
  }
  console.log(`Checked ${locs.length} sitemap.xml routes exist as files.`);
}

if (!fs.existsSync(robotsPath)) {
  failures.push('Missing robots.txt');
} else {
  const robots = fs.readFileSync(robotsPath, 'utf8');
  if (!robots.includes(`${DOMAIN}/sitemap.xml`)) {
    failures.push('robots.txt does not reference https://digibuild-solutions.com/sitemap.xml');
  }
}

// 2. Verify google-site-verification meta tag in index.html
const indexPath = path.join(ROOT, 'index.html');
if (!fs.existsSync(indexPath)) {
  failures.push('Missing index.html');
} else {
  const indexHtml = fs.readFileSync(indexPath, 'utf8');
  if (!indexHtml.includes(GSC_META)) {
    failures.push(`index.html is missing required Google Search Console verification tag: ${GSC_META}`);
  } else {
    console.log('Verified google-site-verification meta tag in index.html.');
  }
}

// 3. Collect all published HTML & JS files
const htmlFiles = collectFiles(ROOT, ['.html']);
const jsFiles = collectFiles(ROOT, ['.js']);

// Index all element IDs per HTML file for anchor validation
const idsByFile = new Map();
const htmlByFile = new Map();
for (const fp of htmlFiles) {
  const content = fs.readFileSync(fp, 'utf8');
  htmlByFile.set(fp, content);
  idsByFile.set(fp, new Set([...content.matchAll(/\bid="([^"]+)"/g)].map(m => m[1])));
}

// 4. Check internal links, anchors, JSON-LD, FAQPage verbatim match, and banned claims on HTML files
for (const fp of htmlFiles) {
  const relFile = path.relative(ROOT, fp).replace(/\\/g, '/');
  const html = htmlByFile.get(fp);
  const pageDir = path.dirname(fp);

  // Banned claim strings
  for (const rx of BANNED_PATTERNS) {
    const match = html.match(rx);
    if (match) {
      failures.push(`${relFile}: banned claim string matched "${match[0]}" (${rx})`);
    }
  }

  // Internal relative href/src resolution & #anchor check
  for (const m of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
    const raw = m[1].trim();
    if (/^(?:https?:|mailto:|tel:|data:|javascript:)/i.test(raw)) continue;

    const [pathPart, hashPart] = raw.split('#');
    let targetFile;
    if (!pathPart || pathPart === './') {
      targetFile = fp;
    } else {
      const resolved = path.resolve(pageDir, pathPart);
      if (fs.existsSync(resolved) && fs.statSync(resolved).isDirectory()) {
        targetFile = path.join(resolved, 'index.html');
      } else {
        targetFile = resolved;
      }
      if (!fs.existsSync(targetFile)) {
        failures.push(`${relFile}: broken internal link "${raw}" -> ${path.relative(ROOT, targetFile)}`);
        continue;
      }
    }

    if (hashPart && targetFile.endsWith('.html')) {
      const targetIds = idsByFile.get(targetFile);
      if (targetIds && !targetIds.has(hashPart)) {
        failures.push(`${relFile}: broken anchor "#${hashPart}" in "${raw}"`);
      }
    }
  }

  // JSON-LD parsing & FAQPage verbatim match
  const ldBlocks = [...html.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi)];
  let faqNode = null;
  ldBlocks.forEach((b, idx) => {
    try {
      const parsed = JSON.parse(b[1]);
      if (parsed['@type'] === 'FAQPage') faqNode = parsed;
      if (Array.isArray(parsed['@graph'])) {
        const f = parsed['@graph'].find(n => n['@type'] === 'FAQPage');
        if (f) faqNode = f;
      }
    } catch (e) {
      failures.push(`${relFile}: invalid JSON-LD block #${idx + 1}: ${e.message}`);
    }
  });

  if (faqNode && Array.isArray(faqNode.mainEntity)) {
    const visQs = [...html.matchAll(/<button[^>]*class="faq-q"[^>]*>[\s\S]*?<span>([\s\S]*?)<\/span>/gi)].map(m => decodeHtml(m[1]));
    const visAs = [...html.matchAll(/<div class="faq-a-inner">([\s\S]*?)<\/div>/gi)].map(m => decodeHtml(m[1]));
    if (visQs.length !== faqNode.mainEntity.length || visAs.length !== faqNode.mainEntity.length) {
      failures.push(`${relFile}: FAQPage count mismatch (visible Q=${visQs.length}, A=${visAs.length}, schema=${faqNode.mainEntity.length})`);
    } else {
      faqNode.mainEntity.forEach((q, i) => {
        if ((q.name || '').trim() !== visQs[i]) {
          failures.push(`${relFile}: FAQPage question #${i + 1} does not match visible text`);
        }
        if ((q.acceptedAnswer?.text || '').trim() !== visAs[i]) {
          failures.push(`${relFile}: FAQPage answer #${i + 1} does not match visible text`);
        }
      });
    }
  }
}

// 5. Check banned claims in published JS files
for (const fp of jsFiles) {
  const relFile = path.relative(ROOT, fp).replace(/\\/g, '/');
  const content = fs.readFileSync(fp, 'utf8');
  for (const rx of BANNED_PATTERNS) {
    const match = content.match(rx);
    if (match) {
      failures.push(`${relFile}: banned claim string matched "${match[0]}" (${rx})`);
    }
  }
}

console.log(`Checked ${htmlFiles.length} HTML files and ${jsFiles.length} JS files for internal links, JSON-LD/FAQPage parity, and banned claims.`);

if (failures.length > 0) {
  console.error(`\nSITE CHECK FAILED (${failures.length} error(s)):`);
  for (const f of failures) console.error('  - ' + f);
  process.exit(1);
}

console.log('\nALL SITE CHECKS PASSED (0 failures).');
