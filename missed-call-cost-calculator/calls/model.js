export function estimate({ calls, slow, won, rate, reach, amount, cost }) {
  const counts = [calls, slow, won];
  if (counts.some(value => !Number.isSafeInteger(value) || value < 0 || value > 1000000)) {
    throw new Error('Enter a whole number from 0 to 1,000,000 for each enquiry and job count.');
  }
  const total = calls + slow;
  if (won > total) throw new Error('Jobs already won cannot exceed the number of distinct enquiries.');
  if ([rate, reach].some(value => !Number.isFinite(value) || value < 0 || value > 100)) {
    throw new Error('Enter percentages between 0 and 100.');
  }
  if ([amount, cost].some(value => !Number.isFinite(value) || value < 0 || value > 10000000)) {
    throw new Error('Enter amounts between $0 and $10,000,000.');
  }
  const expected = total * rate / 100;
  const jobs = Math.max(0, expected - won) * reach / 100;
  return { total, expected, jobs, sales: jobs * amount, contribution: jobs * (amount - cost) };
}
