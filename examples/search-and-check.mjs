// Search by name, then check the best match.
// Run: VARDIC_API_KEY=vd_test_... node examples/search-and-check.mjs "Tesco"
import { BusinessCheck } from '../index.js';

const name = process.argv[2] ?? 'Tesco';
const api = new BusinessCheck();

const found = await api.search(name);
const matches = found.data.items;
if (matches.length === 0) {
  console.error(`No companies match "${name}"`);
  process.exit(1);
}
for (const m of matches) console.log(`${m.number}  ${m.name}`);

const first = matches[0];
const { data } = await api.check(first.number);
console.log(`\n${data.company.name}: ${data.company.status}, risk ${data.risk}`);
