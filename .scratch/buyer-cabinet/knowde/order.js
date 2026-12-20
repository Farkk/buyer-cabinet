const id = key => document.getElementById(key);
const find = selector => document.querySelector(selector);
const menu = id('open-menu');
const aside = id('sections');
const workspace = find('.workspace');
const links = [...aside.querySelectorAll('nav a')];
const small = matchMedia('(max-width: 59.99rem)');
const phone = matchMedia('(max-width: 44.99rem)');
const account = id('company');
const collapse = id('collapse');
const steps = find('[aria-controls="steps"]');
const search = id('query');
let rows = [];
let index = [];
let view;
const demo = id('demo');
const choices = id('choices');
const options = [...choices.querySelectorAll('button')];
const invoice = find('.download');
const normalize = text => text.toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();
invoice.remove();
invoice.hidden = false;
if (location.protocol !== 'file:') invoice.href = '../design/assets/invoice-demo.pdf';

function current(hash) {
  for (const link of links) {
    if (link.hash === hash) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}

function disclose(button, expanded) {
  id(button.getAttribute('aria-controls')).hidden = !expanded;
  button.setAttribute('aria-expanded', String(expanded));
}

function drawer(open, keyboard = true) {
  menu.setAttribute('aria-expanded', String(open));
  menu.querySelector('use').setAttribute('href', open ? '#x' : '#menu-2');
  workspace.classList.toggle('active', open);
  find('.workspace main').inert = open;
  if (open) {
    disclose(account, false);
    if (keyboard) search.focus();
    else find('nav a[aria-current]').focus({ preventScroll: true });
  }
}

function layout() {
  drawer(false);
  workspace.classList.toggle('collapsed', !small.matches && collapse.getAttribute('aria-expanded') === 'false');
  id(small.matches ? 'compact-search' : 'wide-search').append(id('search-form'));
  const sum = id('sum');
  if (phone.matches) {
    id('money-label').after(sum);
    if (view?.invoice) id('bill-note').before(invoice);
  } else {
    find('.amount').append(sum);
    if (view?.invoice) find('.pagebar').append(invoice);
  }
}
small.addEventListener('change', layout);
phone.addEventListener('change', layout);
layout();

function jump(target) {
  const section = id(target);
  section.focus({preventScroll: true});
  if (target === 'overview' || (target === 'invoice' && !phone.matches)) window.scrollTo(0, 0);
  else section.scrollIntoView({block: 'start'});
}

function filter(waiting, term = '') {
  search.value = term;
  const query = normalize(term);
  id('pending').setAttribute('aria-pressed', String(waiting));
  id('all').setAttribute('aria-pressed', String(!waiting && !query));
  let shown = 0;
  rows.forEach((row, i) => {
    row.hidden = waiting ? !row.classList.contains('pending') : !index[i].includes(query);
    if (!row.hidden) shown++;
  });
  const result = '«' + term + '» · найдено ' + shown + ' из ' + rows.length;
  id('search-summary').hidden = !query;
  id('matches').textContent = shown ? result : 'По запросу «' + term + '» ничего не найдено';
  id('items').hidden = !shown;
  id('results').textContent = query ? id('matches').textContent : 'Показано ' + shown + ' из ' + rows.length;
  current(waiting ? '#pending' : '#items-title');
}

menu.addEventListener('click', event => drawer(!workspace.classList.contains('active'), event.detail === 0));
collapse.addEventListener('click', () => {
  const closed = workspace.classList.toggle('collapsed');
  collapse.setAttribute('aria-expanded', String(!closed));
  collapse.title = closed ? 'Развернуть меню' : 'Свернуть меню';
  collapse.setAttribute('aria-label', collapse.title);
});
account.addEventListener('click', () => {
  drawer(false);
  disclose(account, id('requisites').hidden);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Tab' && workspace.classList.contains('active')) {
    if (!event.shiftKey && document.activeElement === links.at(-1)) {
      event.preventDefault();
      menu.focus();
    } else if (event.shiftKey && document.activeElement === menu) {
      event.preventDefault();
      links.at(-1).focus();
    } else if (event.shiftKey && document.activeElement === search) {
      event.preventDefault();
      menu.focus();
    } else if (!event.shiftKey && document.activeElement === menu) {
      event.preventDefault();
      search.focus();
    }
  }
  if (event.key !== 'Escape') return;
  if (!choices.hidden && !choices.inert) {
    event.preventDefault();
    closeChoices(true);
  } else if (!id('requisites').hidden) {
    disclose(account, false);
    account.focus();
  } else if (workspace.classList.contains('active')) {
    event.preventDefault();
    drawer(false);
    menu.focus();
  }
});
document.addEventListener('click', event => {
  if (!id('account').contains(event.target)) disclose(account, false);
  if (!aside.contains(event.target) && !menu.contains(event.target) && workspace.classList.contains('active')) {
    drawer(false);
    menu.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!id('account').contains(event.target)) disclose(account, false);
  if (workspace.classList.contains('active') && !aside.contains(event.target) && !menu.contains(event.target)) drawer(false);
});
steps.addEventListener('click', () => {
  disclose(steps, id('steps').hidden);
  current(id('steps').hidden ? '#overview' : '#steps');
});

for (const link of links) link.addEventListener('click', event => {
  event.preventDefault();
  drawer(false);
  const target = link.hash.slice(1);
  current(link.hash);
  if (target === 'steps') disclose(steps, true);
  if (target === 'items-title' || target === 'pending') {
    filter(target === 'pending');
    jump('items-title');
  } else jump(target);
});

id('show-pending').addEventListener('click', () => {
  filter(view?.step !== 0);
  jump('items-title');
});
id('pending').addEventListener('click', () => filter(true));
id('all').addEventListener('click', () => filter(false));
id('search-form').addEventListener('submit', event => {
  event.preventDefault();
  drawer(false);
  filter(false, search.value.trim());
  jump('items-title');
});
search.addEventListener('input', () => {
  if (!search.value && !id('search-summary').hidden) filter(false);
});
id('clear-search').addEventListener('click', () => {
  filter(false);
  id('all').focus();
});

// Строки таблицы строятся заново только из данных доступного этапа.
const icon = (name, role = '') =>
  '<svg class="icon ' + role + '" aria-hidden="true"><use href="#' + name + '"></use></svg>';

function escapeText(value) {
  const node = document.createElement('span');
  node.textContent = value;
  return node.innerHTML;
}

function product(name) {
  return escapeText(name).replace(/ (\d+ м(?:м)?|\d+°)$/, (_, length) =>
    ' <strong>' + length.replace(' ', ' ') + '</strong>');
}

function shipping(time) {
  if (!time) return 'Срок уточняется';
  const period = time.replace('-', '–').replace(' после оплаты', '');
  return icon('truck', 'narrow') + '<span><span class="narrow">Отгрузка через </span>' +
    escapeText(period) + '<span class="narrow"> после оплаты</span></span>';
}

function rowMarkup(item) {
  const pending = item.status === 'pending';
  const offer = pending
    ? '<span class="waiting">' + icon('clock') + 'Ожидает подбора</span>'
    : icon('arrow-right', 'match') + '<span class="field">Предлагаем</span>' +
      product(item.supplierName) + '<span class="sku">Арт. ' + escapeText(item.supplierSku) + '</span>';
  const total = pending
    ? '<td class="missing">–</td>'.repeat(3)
    : '<td class="price"><span class="narrow" aria-hidden="true">× </span>' + money(item.unitPriceKopecks) + '</td>' +
      '<td class="subtotal"><span class="narrow" aria-hidden="true">= </span>' + money(item.lineTotalKopecks) + '</td>' +
      '<td class="eta">' + shipping(item.shippingEta) + '</td>';
  return `<tr class="${pending ? 'pending' : ''}">
    <th scope="row"><span class="id"><span class="narrow">Позиция № </span>${item.id}</span><img src="../design/assets/fittings/type-${item.id}.svg" width="44" height="44" alt=""></th>
    <td class="request"><span class="field">Вы запросили</span>${product(item.clientName)}</td>
    <td class="offer">${offer}</td>
    <td class="quantity">${pending ? '<span class="narrow">Количество</span>' : ''}${item.quantity} ${escapeText(item.unit)}</td>
    ${total}
  </tr>`;
}

function renderStages(step) {
  const track = find('.track');
  const list = find('#steps ol');
  track.replaceChildren();
  list.replaceChildren();
  stages.forEach((name, i) => {
    const node = document.createElement('li');
    const detail = document.createElement('li');
    const label = i < step ? 'Пройдено' : i === step ? 'Сейчас' : 'Впереди';
    if (i < step) node.className = 'done';
    if (step === i) {
      node.setAttribute('aria-current', 'step');
      detail.setAttribute('aria-current', 'step');
    }
    node.innerHTML = (i < step ? icon('check') : '<span>' + (i + 1) + '</span>') +
      '<span class="sr">' + name + ', ' + label + '</span>';
    detail.innerHTML = '<span>' + label + '</span>' + name;
    track.append(node);
    list.append(detail);
  });
}

function renderOrder(order) {
  view = order;
  workspace.classList.toggle('early', !view.invoice);
  renderStages(view.step);
  id('stage-title').textContent = stages[view.step];
  id('process-title').textContent = 'Подобрано ' + view.count + ' из ' + view.rows.length + ' позиций';
  id('action-copy').innerHTML = view.intro + ' <span>' + view.note + '</span>';
  id('show-pending').innerHTML = (view.step ? 'Показать, что ещё подбирают' : 'Проверить состав заявки') + icon('arrow-down');

  const label = view.invoice ? 'Сумма счёта' : 'Сумма по подобранным позициям';
  find('#amount-slot dt').textContent = label;
  id('sum').textContent = view.amount == null ? 'Пока нет цен' : money(view.amount);
  id('money-label').textContent = view.invoice ? '' : label;
  find('#last-fact dt').textContent = view.invoice ? 'Оплата счёта' : 'Ожидают подбора';
  const last = find('#last-fact dd');
  last.className = view.invoice ? 'status unpaid' : 'waiting-count';
  last.textContent = view.invoice ? 'Не оплачен' : view.waiting + ' позиций';
  find('a[href="#invoice"]').lastChild.textContent = view.invoice ? 'Счёт и оплата' : 'Счёт';
  id('bill-title').textContent = view.invoice ? 'Счёт № ' + view.invoice.number : 'Счёт ещё не выставлен';
  find('.composition').textContent = view.description;
  id('bill-note').innerHTML = view.invoice ? icon('info-circle') + 'Учебный счёт. Оплачивать не нужно.' : '';
  id('bill-note').hidden = !view.invoice;
  find('nav a[href="#pending"] span').textContent = view.waiting;
  find('#pending span').textContent = view.waiting;
  const table = id('items').tBodies[0];
  table.innerHTML = view.rows.map(rowMarkup).join('');
  rows = [...table.rows];
  index = view.rows.map(item => normalize([item.clientName, item.supplierName, item.supplierSku].filter(Boolean).join(' ')));
  current('#overview');
  layout();
}

function clearOrder() {
  drawer(false);
  disclose(account, false);
  disclose(steps, false);
  invoice.remove();
  view = null;
  rows = [];
  index = [];
  id('items').tBodies[0].replaceChildren();
  find('#last-fact dd').className = '';
  find('#amount-slot dt').textContent = '';
  id('money-label').textContent = '';
  id('items').hidden = false;
  id('matches').textContent = '';
  id('results').textContent = '';
  id('search-summary').hidden = true;
  search.value = '';
  id('all').setAttribute('aria-pressed', 'true');
  id('pending').setAttribute('aria-pressed', 'false');
  for (const selector of ['#sum', '#last-fact dt', '#last-fact dd', '#bill-title', '#bill-note',
    '.composition', '#stage-title', '#process-title', '#action-copy', '.track', '#steps ol']) {
    find(selector).textContent = '';
  }
}

// «Демо» доступно при любом ответе, в том числе при медленной загрузке.
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let motion;
function menuMotion(show) {
  motion?.cancel();
  if (reduce.matches || keyboardInput) {
    choices.hidden = !show;
    return;
  }
  motion = choices.animate(
    [{opacity: 0, transform: 'scale(.98)'}, {opacity: 1, transform: 'scale(1)'}],
    {duration: show ? 150 : 100, direction: show ? 'normal' : 'reverse', easing: 'ease-out'}
  );
  if (!show) motion.onfinish = () => { if (choices.inert) choices.hidden = true; };
}
function closeChoices(restore = false) {
  if (choices.hidden || choices.inert) return;
  demo.setAttribute('aria-expanded', 'false');
  choices.inert = true;
  menuMotion(false);
  if (restore) demo.focus({preventScroll: true});
}
function openChoices() {
  disclose(account, false);
  drawer(false);
  choices.hidden = false;
  choices.inert = false;
  demo.setAttribute('aria-expanded', 'true');
  menuMotion(true);
  if (keyboardInput) find('#choices [aria-pressed=true]').focus();
}

let keyboardInput = false;
document.addEventListener('keydown', () => { keyboardInput = true; }, true);
document.addEventListener('pointerdown', () => { keyboardInput = false; }, true);
demo.addEventListener('click', () => {
  if (demo.getAttribute('aria-expanded') === 'true') closeChoices();
  else openChoices();
});
for (const event of ['focusin', 'click']) {
  document.addEventListener(event, e => {
    if (!id('demos').contains(e.target)) closeChoices();
  });
}
id('demos').addEventListener('keydown', event => {
  if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
  event.preventDefault();
  if (choices.hidden || choices.inert) {
    openChoices();
    return;
  }
  const i = options.indexOf(document.activeElement);
  const next = event.key === 'Home' ? 0 : event.key === 'End' ? options.length - 1 :
    (i + (event.key === 'ArrowUp' ? -1 : 1) + options.length) % options.length;
  options[next].focus();
});

function readScenario() {
  const value = new URL(location.href).searchParams.get('demo');
  return Object.hasOwn(scenarios, value) ? value : 'current';
}
function showState(state) {
  document.body.dataset.state = state;
  workspace.hidden = state !== 'ready';
  id('loading').hidden = state !== 'loading';
  id('error').hidden = state !== 'error';
  id('announce').textContent = state === 'loading' ? 'Загружаем заявку…' :
    state === 'ready' ? stages[view.step] + '. ' + id('process-title').textContent : '';
}

let request;
async function refresh(simulation = '', retry = false) {
  request?.abort();
  request = new AbortController();
  const {signal} = request;
  const mode = readScenario();
  for (const button of options.filter(item => item.dataset.demo)) {
    button.setAttribute('aria-pressed', String(mode === button.dataset.demo));
  }
  closeChoices();
  showState('loading');
  clearOrder();
  window.scrollTo(0, 0);
  try {
    const order = await loadOrder(mode, simulation, signal);
    if (signal.aborted) return;
    renderOrder(order);
    showState('ready');
    if (retry && demo.getAttribute('aria-expanded') !== 'true') {
      id(phone.matches ? 'page-title' : 'number').focus({preventScroll: true});
    }
  } catch (error) {
    if (signal.aborted) return;
    clearOrder();
    showState('error');
    if (demo.getAttribute('aria-expanded') !== 'true') id('retry').focus({preventScroll: true});
  }
}

for (const button of options) button.addEventListener('click', () => {
  const url = new URL(location.href);
  if (button.dataset.demo) url.searchParams.set('demo', button.dataset.demo);
  closeChoices(true);
  if (url.href !== location.href) {
    try { history.pushState(null, '', url); }
    catch {
      showState('loading');
      clearOrder();
      location.assign(url.href);
      return;
    }
  }
  refresh(button.dataset.simulation);
});
id('retry').addEventListener('click', () => refresh('', true));
window.addEventListener('popstate', () => refresh());
history.scrollRestoration = 'manual';
refresh();
