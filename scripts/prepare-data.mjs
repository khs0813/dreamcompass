import { readFile, writeFile, mkdir } from 'node:fs/promises';
const dreams = JSON.parse(await readFile(new URL('../src/data/dreams.json', import.meta.url), 'utf8'));
const categories = JSON.parse(await readFile(new URL('../src/data/categories.json', import.meta.url), 'utf8'));
await mkdir(new URL('../public/data/', import.meta.url), { recursive: true });
const index = dreams.map(({ slug, name, emoji, aliases, category, summary }) => ({ slug, name, emoji, aliases, category, summary }));
await writeFile(new URL('../public/data/dream-index.json', import.meta.url), JSON.stringify(index));
await writeFile(new URL('../public/data/categories.json', import.meta.url), JSON.stringify(categories));
console.log(`Prepared ${index.length} dream search entries`);
