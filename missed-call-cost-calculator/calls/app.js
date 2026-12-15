import { get, download, linkForm, setError } from '../shared/ui.js';
import { estimate } from './model.js';

const amount = new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD', minimumFractionDigits: 0, maximumFractionDigits: 2 });
const count = new Intl.NumberFormat('en-AU', { maximumFractionDigits: 3 });
const precise = new Intl.NumberFormat('en-AU', { maximumSignificantDigits: 3 });
const quantity = value => value > 0 && value < 0.001 ? precise.format(value) : count.format(value);
const money = value => amount.format(Math.abs(value) < 0.005 ? 0 : value);
let report = '';

function render() {
  try {
    const inputs = [...get('details').querySelectorAll('input')];
    if (inputs.some(field => field.value === '' || field.validity.badInput)) {
      throw new Error('Fill in each figure. Use zero where it applies.');
    }
    if (inputs.some(field => field.validity.stepMismatch)) {
      throw new Error('Use whole counts for jobs and enquiries, and up to two decimal places for dollars.');
    }
    const values = Object.fromEntries(inputs.map(field => [field.id, field.valueAsNumber]));
    const result = estimate(values);
    setError();
    get('balance').textContent = money(result.balance);
    get('service').textContent = money(result.serviceCost);
    get('contribution').textContent = money(result.contribution);
    get('total').textContent = count.format(result.total);
    get('jobs').textContent = quantity(result.jobs);
    get('sales').textContent = money(result.sales);
    get('expense').textContent = money(result.jobs * values.cost);
    let note = 'This is what would be left in an average month in year one if the extra jobs come through.';
    if (result.balance < -0.005) note = 'The extra work falls short of covering costs by ' + money(-result.balance) + ' a month on average in year one.';
    else if (Math.abs(result.balance) <= 0.005) note = 'The monthly balance is about zero after direct costs and the service bill.';
    if (result.jobs === 0) note += ' These figures show no extra jobs from replying sooner.';
    get('interpret').textContent = note;
    const jobsLabel = n => count.format(n) + (n === 1 ? ' extra job' : ' extra jobs');
    let threshold = 'No service or setup cost entered.';
    if (result.annualJobsNeeded === null) {
      threshold = 'There’s no money left per job after direct costs to pay for a service. Check your price and costs.';
    } else if (result.annualJobsNeeded > 0) {
      threshold = 'The first year costs ' + money(result.annualCost) + ' including setup. You need ' +
        jobsLabel(result.annualJobsNeeded) + ' over the year to cover that bill.';
    }
    get('threshold').textContent = threshold;
    const gap = Math.max(0, result.expected - values.won);
    get('math').textContent = `At a ${values.rate}% win rate, you’d expect ${quantity(result.expected)} wins from these enquiries. You already won ${values.won}. This estimate counts ${values.reach}% of the remaining gap (${quantity(gap)}).`;
    const assumptions = inputs.map(field => field.labels[0].textContent.trim() + ': ' + field.value);
    const totals = [...document.querySelectorAll('dl div')].map(row => row.firstElementChild.textContent + ': ' + row.lastElementChild.textContent);
    report = ['Monthly missed enquiry estimate (AUD, based on your inputs)', ...assumptions, '', ...totals,
      'Monthly balance after service costs: ' + money(result.balance), note, threshold, get('math').textContent,
      'Setup is spread over 12 months. Check actual jobs won and bills before committing.'].join('\n');
  } catch (error) {
    report = '';
    setError(error.message);
  }
}

get('save').addEventListener('click', () => download('monthly-enquiry-estimate.txt', report));
linkForm(render, () => {});
