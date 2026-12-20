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
const rows = [...id('items').tBodies[0].rows];
const invoice = find('.download');
const normalize = text => text.toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();
const index = rows.map(row => normalize(row.querySelector('.request').textContent.replace('Вы запросили','') + ' ' + row.querySelector('.offer').textContent.replace('Предлагаем','').replace('Арт.',' ')));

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
  find('main').inert = open;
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
  if (phone.matches) {
    id('bill-title').after(id('sum'));
    id('bill-note').before(invoice);
  } else {
    find('.amount').append(id('sum'));
    find('.pagebar').append(invoice);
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
  if (!id('requisites').hidden) {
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
  filter(true);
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
