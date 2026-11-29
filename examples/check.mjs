// Check one company and print its status, filings and risk flags.
// Run: VARDIC_API_KEY=vd_test_... node examples/check.mjs 00445790
import { BusinessCheck, VardicApiError } from '../index.js';

const number = process.argv[2] ?? '00445790';
const api = new BusinessCheck(); // reads VARDIC_API_KEY

try {
  const { data } = await api.check(number);
  console.log(`${data.company.name}: ${data.company.status}, ${data.company.ageYears} years old`);
  console.log('Accounts overdue:', data.company.accounts.overdue);
  console.log('Risk:', data.risk);
  for (const f of data.flags) console.log(`- ${f.severity}: ${f.message}`);
} catch (e) {
  if (e instanceof VardicApiError && e.code === 'company_not_found') {
    console.error(`No company found for ${number}`);
    process.exitCode = 1;
  } else {
    throw e;
  }
}
