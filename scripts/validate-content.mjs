import { readFile } from 'node:fs/promises';
const dreams = JSON.parse(await readFile(new URL('../src/data/dreams.json', import.meta.url), 'utf8'));
const categories = JSON.parse(await readFile(new URL('../src/data/categories.json', import.meta.url), 'utf8'));
const errors = [];
const slugs = new Set();
const names = new Set();
const categorySlugs = new Set(categories.map((item) => item.slug));
if (dreams.length < 60) errors.push('At least 60 dream entries are required.');
for (const dream of dreams) {
  for (const key of ['slug','name','emoji','summary','meaning','positive','caution','action','category']) if (!dream[key]) errors.push(`${dream.slug || 'unknown'} missing ${key}`);
  if (slugs.has(dream.slug)) errors.push(`Duplicate slug: ${dream.slug}`); else slugs.add(dream.slug);
  if (names.has(dream.name)) errors.push(`Duplicate name: ${dream.name}`); else names.add(dream.name);
  if (!categorySlugs.has(dream.category)) errors.push(`Unknown category on ${dream.slug}`);
  if (!Array.isArray(dream.scenarios) || dream.scenarios.length < 4) errors.push(`${dream.slug} needs four scenarios`);
  if (!Array.isArray(dream.questions) || dream.questions.length < 3) errors.push(`${dream.slug} needs three questions`);
  if (dream.adLayout && !['standard', 'long'].includes(dream.adLayout)) errors.push(`${dream.slug} has invalid adLayout`);
  if (dream.adLayout === 'long' && (!Array.isArray(dream.faqs) || dream.faqs.length < 3)) errors.push(`${dream.slug} long adLayout requires three custom faqs`);
}
for (const dream of dreams) for (const related of dream.related || []) if (!slugs.has(related)) errors.push(`${dream.slug} related slug missing: ${related}`);
for (const dream of dreams) for (const related of dream.crossRelated || []) if (!slugs.has(related)) errors.push(`${dream.slug} crossRelated slug missing: ${related}`);
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`Validated ${dreams.length} dream entries across ${categories.length} categories`);
