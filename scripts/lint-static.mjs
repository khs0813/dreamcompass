import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const root = new URL('..', import.meta.url);
const requiredEnvKeys = [
  'PUBLIC_ADFIT_ENABLED',
  'PUBLIC_ADFIT_ALLOWED_HOSTS',
  'PUBLIC_ADFIT_DETAIL_THIRD_ENABLED',
  'PUBLIC_ADFIT_DESKTOP_SIDE_RAIL_ENABLED',
  'PUBLIC_ADFIT_HOME_AFTER_SEARCH_M_320X100',
  'PUBLIC_ADFIT_HOME_AFTER_SEARCH_D_728X90',
  'PUBLIC_ADFIT_HOME_BETWEEN_SECTIONS_M_300X250',
  'PUBLIC_ADFIT_HOME_BETWEEN_SECTIONS_D_728X90',
  'PUBLIC_ADFIT_DIRECTORY_AFTER_SEARCH_M_320X100',
  'PUBLIC_ADFIT_DIRECTORY_AFTER_SEARCH_D_728X90',
  'PUBLIC_ADFIT_DIRECTORY_MID_M_300X250',
  'PUBLIC_ADFIT_DIRECTORY_MID_D_300X250',
  'PUBLIC_ADFIT_DIRECTORY_LOWER_M_320X100',
  'PUBLIC_ADFIT_DIRECTORY_LOWER_D_728X90',
  'PUBLIC_ADFIT_CATEGORY_MID_M_300X250',
  'PUBLIC_ADFIT_CATEGORY_MID_D_728X90',
  'PUBLIC_ADFIT_DETAIL_AFTER_SUMMARY_M_320X100',
  'PUBLIC_ADFIT_DETAIL_AFTER_SUMMARY_D_728X90',
  'PUBLIC_ADFIT_DETAIL_AFTER_SCENARIOS_M_300X250',
  'PUBLIC_ADFIT_DETAIL_AFTER_SCENARIOS_D_300X250',
  'PUBLIC_ADFIT_DETAIL_AFTER_FAQ_M_320X100',
  'PUBLIC_ADFIT_DETAIL_AFTER_FAQ_D_728X90',
  'PUBLIC_ADFIT_DETAIL_SIDE_D_160X600'
];
const errors = [];

const readProjectFile = (path) => readFile(new URL(path, root), 'utf8');

const walk = async (dir, files = []) => {
  const entries = await readdir(new URL(dir, root), { withFileTypes: true });
  for (const entry of entries) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (['node_modules', 'dist', '.git', '.astro', '.idea'].includes(entry.name)) continue;
      await walk(path, files);
    } else {
      files.push(path);
    }
  }
  return files;
};

const envExample = await readProjectFile('.env.example');
for (const key of requiredEnvKeys) {
  if (!envExample.includes(`${key}=`)) errors.push(`.env.example missing ${key}`);
}

const privacy = await readProjectFile('src/pages/privacy.astro');
if (privacy.includes('PUBLIC_GA_ID')) errors.push('privacy page exposes internal PUBLIC_GA_ID name');
if (!privacy.includes('카카오 AdFit')) errors.push('privacy page missing Kakao AdFit disclosure');

const adfitJs = await readProjectFile('public/js/adfit.js');
for (const forbidden of ['setInterval', 'data-ad-onfail']) {
  if (adfitJs.includes(forbidden)) errors.push(`public/js/adfit.js must not include ${forbidden}`);
}
if (/addEventListener\(\s*['"]click['"]/.test(adfitJs)) errors.push('public/js/adfit.js must not attach click handlers');
if (!adfitJs.includes('https://t1.kakaocdn.net/kas/static/ba.min.js')) errors.push('AdFit SDK URL missing');
if (!adfitJs.includes("endsWith('.onrender.com')")) errors.push('AdFit host gate must block onrender.com previews');

const layout = await readProjectFile('src/layouts/BaseLayout.astro');
if (!layout.includes('data-adfit-config')) errors.push('BaseLayout must expose AdFit runtime config');
if (!layout.includes('/js/adfit.js')) errors.push('BaseLayout must include AdFit loader when enabled');

const sourceFiles = await walk('.');
const realDanPattern = /DAN-(?!REPLACE-ME\b)[A-Za-z0-9_-]{6,}/g;
for (const path of sourceFiles) {
  if (!/\.(astro|ts|js|mjs|json|md|yaml|yml|example)$/.test(path)) continue;
  const source = await readProjectFile(path);
  const matches = source.match(realDanPattern);
  if (matches) errors.push(`${path} contains possible hardcoded AdFit unit: ${matches[0]}`);
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log('Static lint checks passed');
