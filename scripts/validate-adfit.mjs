import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const root = new URL('..', import.meta.url);
const errors = [];

const readProjectFile = (path) => readFile(new URL(path, root), 'utf8');

const walk = async (dir, files = []) => {
  const entries = await readdir(new URL(dir, root), { withFileTypes: true });
  for (const entry of entries) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) await walk(path, files);
    else files.push(path);
  }
  return files;
};

const htmlFiles = (await walk('dist')).filter((path) => path.endsWith('.html'));
const routeFor = (path) => {
  if (path === 'dist/index.html') return '/';
  if (path === 'dist/404.html') return '/404.html';
  return `/${path.replace(/^dist\//, '').replace(/index\.html$/, '').replace(/\.html$/, '')}`;
};
const pageKind = (route) => {
  if (route === '/') return 'home';
  if (route === '/dream/') return 'directory';
  if (route.startsWith('/category/')) return 'category';
  if (route.startsWith('/dream/')) return 'detail';
  if (['/bookmarks/', '/about/', '/privacy/', '/404.html'].includes(route)) return 'no-ad';
  return 'other';
};
const maxByKind = { home: 2, directory: 3, category: 1, detail: 3, 'no-ad': 0, other: 0 };

for (const path of htmlFiles) {
  const html = await readProjectFile(path);
  const route = routeFor(path);
  const kind = pageKind(route);
  const slotCount = (html.match(/data-adfit-slot/g) || []).length;
  const insCount = (html.match(/kakao_ad_area/g) || []).length;
  const sdkCount = (html.match(/ba\.min\.js/g) || []).length;
  if (slotCount > maxByKind[kind]) errors.push(`${route} has ${slotCount} AdFit slots, max ${maxByKind[kind]}`);
  if (kind === 'detail' && slotCount > 2 && !html.includes('data-ad-placement="detail.afterFaq"')) errors.push(`${route} detail page exceeds standard count without afterFaq`);
  if (kind === 'no-ad' && slotCount !== 0) errors.push(`${route} must not render ads`);
  if (insCount !== 0) errors.push(`${route} must not include static kakao_ad_area ins`);
  if (sdkCount !== 0) errors.push(`${route} must not statically include AdFit SDK`);
}

const adfitJs = await readProjectFile('dist/js/adfit.js');
for (const hostGuard of ['localhost', '127.0.0.1', '.onrender.com', 'preview']) {
  if (!adfitJs.includes(hostGuard)) errors.push(`AdFit loader missing host guard: ${hostGuard}`);
}
if (adfitJs.includes('setInterval')) errors.push('AdFit loader must not implement automatic refresh');
if ((adfitJs.match(/ba\.min\.js/g) || []).length !== 1) errors.push('AdFit loader must reference SDK once');

const sourceFiles = (await walk('src')).concat(await walk('public'), await walk('scripts'), ['.env.example', 'README.md']);
const realDanPattern = /DAN-(?!REPLACE-ME\b)[A-Za-z0-9_-]{6,}/g;
for (const path of sourceFiles) {
  const source = await readProjectFile(path);
  const matches = source.match(realDanPattern);
  if (matches) errors.push(`${path} contains possible hardcoded AdFit unit: ${matches[0]}`);
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`AdFit validation passed for ${htmlFiles.length} HTML files`);
