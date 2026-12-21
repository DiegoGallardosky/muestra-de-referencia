// Presentación solamente. El catálogo, la sesión y los permisos siguen en app.js.
(() => {
  const byId = id => document.getElementById(id);
  const grid = byId('catalogGrid');
  const search = byId('searchInput');
  const clear = byId('clearFilters');
  const inputs = [search, byId('filterForm'), byId('filterSite')];
  const tabs = [byId('showPiecesBtn'), byId('showDesignsBtn')];
  const status = byId('syncStatus');
  const updateStatus = () => {
    const message = status.textContent;
    status.parentElement.classList.toggle("connecting", message.startsWith("Conectando"));
    status.parentElement.classList.toggle('online', /^(Base central conectada|Guardado en Supabase)/.test(message));
    byId('retrySync').hidden = !/error|pendiente|sin sincronizar|sin conexión/i.test(message);
  };
  new MutationObserver(updateStatus).observe(status, { childList:true, characterData:true, subtree:true });
  updateStatus();

  function viewState() {
    const designs = tabs[1].classList.contains('active');
    for (const tab of tabs) tab.setAttribute('aria-pressed', tab.classList.contains('active'));
    search.placeholder = designs ? 'Buscar por ID, esquema o sitio…' : 'Buscar por ID, sitio o colección…';
    clear.hidden = !inputs.some(input => input.value);
    const total = grid.getElementsByClassName('card').length;
    byId('results').textContent = total + (designs ? (total === 1 ? ' diseño' : ' diseños') : (total === 1 ? ' registro' : ' registros'));
  }
  function prepareCard(card) {
    card.tabIndex = 0;
    card.setAttribute('role','button');
    const count = card.querySelector('.chip:last-child');
    if (count && /^\d+ diseño\(s\)$/.test(count.textContent)) {
      const n = parseInt(count.textContent,10);
      count.textContent = n === 1 ? '1 diseño' : n + ' diseños';
    }
  }
  let frame;
  new MutationObserver(records => {
    for (const r of records) for (const card of r.addedNodes) {
      if (card.classList?.contains('card')) {
        prepareCard(card);
      }
    }
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(viewState);
  }).observe(grid, {childList:true});
  grid.querySelectorAll('.card').forEach(prepareCard);
  grid.addEventListener('keydown', e => {
    if (e.target.classList.contains('card') && ['Enter',' '].includes(e.key)) {
      e.preventDefault();
      e.target.click();
    }
  });
  clear.addEventListener('click', () => {
    inputs.forEach(input => {input.value='';});
    search.dispatchEvent(new Event('input', {bubbles:true}));
    search.focus();
  });
  document.querySelectorAll('[data-nav]').forEach(el => el.addEventListener('click', () => window.scrollTo({top:0,behavior:'instant'})));
  viewState();
})();
