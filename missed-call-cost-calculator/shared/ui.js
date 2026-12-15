export const get = id => document.getElementById(id);

export function linkForm(render, reset) {
  const form = get('details');
  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('input', render);
  get('reset-fields').addEventListener('click', () => {
    form.reset();
    reset();
    render();
    form.querySelector('input,select').focus();
  });
  reset();
  render();
}

export function setError(message = '') {
  get('error').textContent = message;
  get('error').hidden = !message;
  get('result').hidden = Boolean(message);
  get('invalid').hidden = !message;
  if (get('feedback')) get('feedback').textContent = '';
}

export function enableCopy(output, label = 'Copied') {
  get('copy').addEventListener('click', async () => {
    const field = get(output);
    const draft = field.value;
    try {
      await navigator.clipboard.writeText(draft);
      if (field.value === draft) get('feedback').textContent = label;
    } catch {
      field.focus();
      field.select();
      get('feedback').textContent = 'Select Copy on your device to copy the highlighted text.';
    }
  });
}

export function download(name, text) {
  const link = document.createElement('a');
  link.download = name;
  link.href = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
