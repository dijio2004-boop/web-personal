const catalog = document.querySelector('#materiales');
const moduleSelect = catalog.querySelector('#office-module');
const search = catalog.querySelector('#office-search');
const shortcuts = catalog.querySelector('#office-types');
const count = catalog.querySelector('#office-count');
const clear = catalog.querySelector('#office-clear');
const modules = [...catalog.querySelectorAll('[data-module]')];
const types = { manuales: 'Manuales y guías', ejercicios: 'Ejercicios y prácticas', infografias: 'Infografías' };
let selectedType = '';

function normalize(value) {
  return value.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
}

function renderMaterials() {
  const terms = normalize(search.value.trim()).split(/\s+/).filter(Boolean);
  const totals = {};
  let visible = 0;
  for (const card of modules) {
    const inScope = !moduleSelect.value || card.dataset.module === moduleSelect.value;
    let cardVisible = false;
    for (const group of card.querySelectorAll('[data-type]')) {
      const type = group.dataset.type;
      const resources = [...group.querySelectorAll('[data-resource]')];
      if (inScope) totals[type] = (totals[type] || 0) + resources.length;
      let groupVisible = false;
      for (const resource of resources) {
        const searchable = normalize(resource.textContent + ' ' + card.querySelector('h3').textContent);
        const matches = inScope && (!selectedType || type === selectedType) && terms.every(term => searchable.includes(term));
        resource.hidden = !matches;
        if (matches) visible++;
        groupVisible ||= matches;
      }
      group.hidden = !groupVisible;
      cardVisible ||= groupVisible;
    }
    card.hidden = !cardVisible;
  }
  for (const button of shortcuts.querySelectorAll('button')) {
    const type = button.dataset.kind;
    button.hidden = Boolean(type && !totals[type]);
    button.textContent = type ? types[type] + ' (' + (totals[type] || 0) + ')' : 'Todos';
    button.setAttribute('aria-pressed', String(type === selectedType));
  }
  count.textContent = visible ? visible + (visible === 1 ? ' material' : ' materiales') : 'No hay resultados para estos filtros.';
  clear.hidden = !selectedType && !search.value;
}

function resetScope() {
  selectedType = '';
  search.value = '';
  renderMaterials();
}

function followModuleLink() {
  const match = /^#(?:material|practicas|infografias)-modulo-([1-4])$/.exec(location.hash);
  if (match || location.hash === '#materiales') {
    moduleSelect.value = match?.[1] || '';
    resetScope();
    if (match) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }
}

for (const type of ['', ...Object.keys(types)]) {
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.kind = type;
  button.addEventListener('click', () => { selectedType = type; renderMaterials(); });
  shortcuts.append(button);
}
moduleSelect.addEventListener('change', () => { selectedType = ''; renderMaterials(); });
search.addEventListener('input', renderMaterials);
clear.addEventListener('click', () => { resetScope(); search.focus(); });
document.addEventListener('click', event => {
  const target = event.target.closest('a[href^="#"]');
  if (target?.getAttribute('href') === location.hash) followModuleLink();
});
window.addEventListener('hashchange', followModuleLink);
renderMaterials();
followModuleLink();
