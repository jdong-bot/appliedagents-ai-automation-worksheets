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
      throw new Error('Fill in all seven figures. Use zero where it applies.');
    }
    if (inputs.some(field => field.validity.stepMismatch)) {
      throw new Error('Use whole counts for jobs and enquiries, and up to two decimal places for dollars.');
    }
    const values = Object.fromEntries(inputs.map(field => [field.id, field.valueAsNumber]));
    const result = estimate(values);
    setError();
    get('contribution').textContent = money(result.contribution);
    get('total').textContent = count.format(result.total);
    get('jobs').textContent = quantity(result.jobs);
    get('sales').textContent = money(result.sales);
    get('expense').textContent = money(result.jobs * values.cost);
    let note = 'This is what’s left to cover faster replies and overheads if the extra jobs come through.';
    if (result.jobs === 0) note = 'These figures show no extra jobs from replying sooner.';
    else if (result.contribution <= 0) note = 'The direct costs use up all the extra sales. Check your margin first.';
    get('interpret').textContent = note;
    const gap = Math.max(0, result.expected - values.won);
    get('math').textContent = `At a ${values.rate}% win rate, you’d expect ${quantity(result.expected)} wins from these enquiries. You already won ${values.won}. This estimate counts ${values.reach}% of the remaining gap (${quantity(gap)}).`;
    const assumptions = inputs.map(field => field.labels[0].textContent.trim() + ': ' + field.value);
    const totals = [...document.querySelectorAll('dl div')].map(row => row.firstElementChild.textContent + ': ' + row.lastElementChild.textContent);
    report = ['Monthly missed enquiry estimate (AUD, excluding GST)', ...assumptions, '', ...totals,
      'After direct costs: ' + money(result.contribution), note, get('math').textContent,
      'These are assumptions. Check actual wins and deduct the cost of improving your response.'].join('\n');
  } catch (error) {
    report = '';
    setError(error.message);
  }
}

get('save').addEventListener('click', () => download('monthly-enquiry-estimate.txt', report));
linkForm(render, () => {});
