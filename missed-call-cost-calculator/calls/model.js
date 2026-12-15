export function estimate({ calls, slow, won, rate, reach, amount, cost, monthly = 0, setup = 0 }) {
  const counts = [calls, slow, won];
  if (counts.some(value => !Number.isSafeInteger(value) || value < 0 || value > 1000000)) {
    throw new Error('Enter a whole number from 0 to 1,000,000 for each enquiry and job count.');
  }
  const total = calls + slow;
  if (won > total) throw new Error('Jobs already won cannot exceed the number of distinct enquiries.');
  if ([rate, reach].some(value => !Number.isFinite(value) || value < 0 || value > 100)) {
    throw new Error('Enter percentages between 0 and 100.');
  }
  if ([amount, cost, monthly, setup].some(value => !Number.isFinite(value) || value < 0 || value > 10000000)) {
    throw new Error('Enter amounts between $0 and $10,000,000.');
  }
  const expected = total * rate / 100;
  const jobs = Math.max(0, expected - won) * reach / 100;
  // Use cents for the whole-job threshold so an exact break-even never rounds up a job.
  const cents = dollars => Math.round(dollars * 100);
  const margin = cents(amount) - cents(cost);
  const yearCost = 12 * cents(monthly) + cents(setup);
  const serviceCost = yearCost / 1200;
  const contribution = jobs * margin / 100;
  const annualJobsNeeded = margin > 0 ? Math.ceil(yearCost / margin) : null;
  return { total, expected, jobs, sales: jobs * amount, contribution, serviceCost,
    annualCost: yearCost / 100, annualJobsNeeded, balance: contribution - serviceCost };
}
