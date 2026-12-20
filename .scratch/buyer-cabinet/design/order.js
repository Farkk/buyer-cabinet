const byId = id => document.getElementById(id);

for (const button of document.querySelectorAll('button[aria-expanded]')) {
  const panel = byId(button.getAttribute('aria-controls'));
  button.addEventListener('click', () => {
    panel.hidden = !panel.hidden;
    button.setAttribute('aria-expanded', String(!panel.hidden));
  });
}

const all = byId('all');
const pending = byId('pending');
const rows = [...byId('items').tBodies[0].rows];

function showRows(onlyPending) {
  all.setAttribute('aria-pressed', String(!onlyPending));
  pending.setAttribute('aria-pressed', String(onlyPending));
  for (const row of rows) {
    row.hidden = onlyPending && !row.classList.contains('pending');
  }
  byId('results').textContent = onlyPending ? 'Показана 1 позиция из 10' : 'Показаны все 10 позиций';
}

all.addEventListener('click', () => showRows(false));
pending.addEventListener('click', () => showRows(true));
byId('show-pending').addEventListener('click', () => {
  showRows(true);
  const title = byId('items-title');
  title.focus({ preventScroll: true });
  title.scrollIntoView({ block: 'start' });
});
